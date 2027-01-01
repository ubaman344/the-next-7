import test from "node:test";
import assert from "node:assert/strict";
import {parseRequest,researchHash,readResearch} from "../src/request.ts";
test("only normalized batch and range travel in the URL",()=>{
  const q=parseRequest("YC W26, companies 2–4");
  assert.equal(researchHash(q),"#research/Winter-2026/2-4");
  assert.deepEqual(readResearch(researchHash(q)),q);
});
test("invalid deep links cannot request arbitrary feeds",()=>{
  for(const path of ["../all","Winter-2026/5-1","Summer-2026/0-2","Fall-2026/1-3?x"])
    assert.equal(readResearch("#research/"+path),null);
});
