import test from "node:test";
import assert from "node:assert/strict";
import { analyze } from "../worker/ai.mjs";
import { companyHome } from "../worker/site.mjs";
test("site audits reject paths and non-domain inputs",()=>{
  for(const domain of ["example.com/?key=x","localhost","127.0.0.1","a@site.com"])assert.equal(companyHome(domain),null);
});
test("no website audit without matching retrieval metadata",async()=>{
  async function run(host){
    const req=new Request("https://example.org",{method:"POST",body:JSON.stringify({task:"site",company:{name:"A",domain:"example.com"}})});
    return analyze(req,{PRIVATE_MODE:"true",GEMINI_API_KEY:"mock"},async()=>Response.json({candidates:[{
      content:{parts:[{text:"Audit"}]},urlContextMetadata:{urlMetadata:[{
        retrievedUrl:"https://"+host,urlRetrievalStatus:"URL_RETRIEVAL_STATUS_SUCCESS"
      }]}}]}));
  }
  assert.equal((await run("wrong.org")).status,422);
  assert.match((await (await run("www.example.com")).json()).text,/Homepage:/);
});
