import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker/index.mjs";
const origin="https://example.org";
const env={APP_PASSWORD:crypto.randomUUID(),ASSETS:{fetch:()=>new Response("ok")}};
test("gate assets, reject cross-origin login, validate session",async()=>{
  const call=(path,options,config=env)=>worker.fetch(new Request(origin+path,options),config);
  assert.equal((await call("/",{},{})).status,503);
  assert.equal((await call("/assets/app.js")).status,401);
  assert.equal((await call("/api/login",{method:"POST"})).status,403);
  const login=password=>call("/api/login",{method:"POST",headers:{origin},body:new URLSearchParams({password})});
  assert.equal((await login("bad")).status,401);
  const ok=await login(env.APP_PASSWORD);
  const cookie=ok.headers.get("set-cookie").split(";")[0];
  assert.equal((await call("/",{headers:{cookie}})).status,200);
  assert.equal((await call("/",{headers:{cookie:cookie+"x"}})).status,401);
});
