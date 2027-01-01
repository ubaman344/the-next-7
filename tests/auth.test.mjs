import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker/index.mjs";
const origin="https://example.org";
const env={PRIVATE_MODE:"true",APP_PASSWORD:crypto.randomUUID(),ASSETS:{fetch:()=>new Response("ok")}};
test("gate assets, reject cross-origin login, validate session",async()=>{
  const call=(path,options,config=env)=>worker.fetch(new Request(origin+path,options),config);
  assert.equal((await call("/",{},{PRIVATE_MODE:"true"})).status,503);
  assert.equal((await call("/assets/app.js")).status,401);
  assert.equal((await call("/api/login",{method:"POST"})).status,403);
  const login=password=>call("/api/login",{method:"POST",headers:{origin},body:new URLSearchParams({password})});
  assert.equal((await login("bad")).status,401);
  const ok=await login(env.APP_PASSWORD);
  const cookie=ok.headers.get("set-cookie").split(";")[0];
  assert.equal((await call("/",{headers:{cookie}})).status,200);
  assert.equal((await call("/",{headers:{cookie:cookie+"x"}})).status,401);
});
test("public mode serves the dashboard but never the shared snapshot",async()=>{
  const config={ASSETS:env.ASSETS};
  for(const path of ["/","/assets/app.js"]) assert.equal((await worker.fetch(new Request(origin+path),config)).status,200);
  for(const method of ["GET","PUT"]) assert.equal((await worker.fetch(new Request(origin+"/api/workspace",{method}),config)).status,403);
  assert.equal((await worker.fetch(new Request(origin+"/api/analyze",{method:"POST"}),config)).status,403);
});
