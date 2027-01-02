import test from "node:test";
import assert from "node:assert/strict";
import {portfolioRows,portfolio} from "../worker/portfolio.mjs";
import {analyze} from "../worker/ai.mjs";
test("Antler extracts dated facts with stable non-YC IDs",()=>{
 const html='<article data-ph-capture-attribute-company="A &amp; B" data-ph-capture-attribute-company_id="abc" data-filter-year="2025" data-filter-sectors="AI|Health"><a class="company_visual" href="https://example.org/path"></a></article>';
 const [a]=portfolioRows("antler",html);
 assert.equal(a.name,"A & B");assert.equal(a.domain,"example.org");assert.equal(a.period,"2025");
 assert.deepEqual(a.tags,["AI","Health"]);assert.ok(a.id<0 && a.id===portfolioRows("antler",html)[0].id);
});
test("a16z extracts investment year and avoids email and unsafe links",()=>{
 const data=[{id:"7",name:"Demo",email:"PRIVATE",url:"javascript:alert(1)",initial_a16z_date_funded:"2019-01-08"}];
 const [a]=portfolioRows("a16z",'<div data-companies="'+JSON.stringify(data).replaceAll('"',"&quot;")+'">');
 assert.equal(a.period,"2019");assert.equal(a.site,"");assert.ok(!JSON.stringify(a).includes("PRIVATE"));
});
test("Techstars requires a labeled company website",()=>{
 const html='<p class="MuiTypography-h5">Demo</p><p class="MuiTypography-caption">2020</p><a href="https://demo.org" aria-label="Website">';
 const [a]=portfolioRows("techstars",html);
 assert.equal(a.name,"Demo");assert.equal(a.period,"2020");
 assert.throws(()=>portfolioRows("techstars",html.replace("Website","Social")));
});
test("restrict portfolio URLs and report format errors",async()=>{
 const request=k=>new Request("https://example.org/api/portfolio/"+k);
 const send=async()=>new Response("unknown");
 assert.equal((await portfolio(request("unknown"),send,null)).status,404);
 assert.equal((await portfolio(request("antler"),send,null)).status,502);
});
test("homepage founder reports need confirmed URL retrieval",async()=>{
 for(const domain of ["demo.org","wrong.org"]){
 const req=new Request("https://example.org",{method:"POST",body:JSON.stringify({company:{name:"Demo",domain:"demo.org"},task:"homepageTeam",evidence:"PRIVATE"})});
 const res=await analyze(req,{PRIVATE_MODE:"true",GEMINI_API_KEY:"fake"},async(_,init)=>{
   assert.ok(!init.body.includes("PRIVATE"));
   return Response.json({candidates:[{content:{parts:[{text:"No founders listed"}]},urlContextMetadata:{urlMetadata:[{retrievedUrl:"https://"+domain+"/",urlRetrievalStatus:"URL_RETRIEVAL_STATUS_SUCCESS"}]}}]});
 });
 assert.equal(res.status,domain==="demo.org"?200:422);
 }
});
import {loadPortfolio} from "../src/portfolioFeed.ts";
import {readFileSync} from "node:fs";
test("all shipped backups work when the live Worker returns 502",async()=>{
  const ids=new Set();
  for(const key of ["antler","a16z","techstars"]){
    const rows=await loadPortfolio(key,async path=>path.startsWith("/api/")?new Response(null,{status:502}):new Response(readFileSync("public"+path)));
    assert.ok(rows.length>0);
    for(const row of rows){
      assert.ok(row.name && row.snapshot && row.id<0 && !ids.has(row.id));
      assert.ok(!row.site || /^https?:/.test(row.site));
      ids.add(row.id);
    }
  }
});
test("prefer the live portfolio and identify Worker snapshots",async()=>{
  for(const fallback of [true,false]){
    const rows=await loadPortfolio("antler",async()=>Response.json([{name:"Test"}],{headers:fallback?{"X-Portfolio-Date":"2027-01-02"}:{}}));
    assert.equal(rows[0].snapshot,fallback?"2027-01-02":undefined);
  }
});
