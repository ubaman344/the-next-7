import test from "node:test";
import assert from "node:assert/strict";
import { analyze } from "../worker/ai.mjs";
const request=(task="brief")=>new Request("https://example.org",{method:"POST",body:JSON.stringify({task,company:{name:"Test",email:"PRIVATE"}})});
const env={GEMINI_API_KEY:"fake"};
test("only expected inputs reach provider",async()=>{
  const res=await analyze(request(),env,async(url,init)=>{
    assert.ok(!url.includes("fake"));
    assert.ok(!init.body.includes("PRIVATE"));
    return Response.json({candidates:[{content:{parts:[{text:"example"}]}}]});
  });
  assert.equal((await res.json()).text,"example");
});
test("configuration, task and quota errors",async()=>{
  assert.equal((await analyze(request(),{})).status,503);
  assert.equal((await analyze(request("bad"),env)).status,400);
  assert.equal((await analyze(request(),env,async()=>new Response(null,{status:429}))).status,429);
});
test("founder brief requires evidence",async()=>assert.equal((await analyze(request("founder"),env)).status,400));
