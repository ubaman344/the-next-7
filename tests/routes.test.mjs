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
import { adjacent } from "../src/request.ts";
test("partial last range returns to original window and invalid starts can recover",()=>{
  const first=parseRequest("YC W26, first 5");
  const links=adjacent(first,7);
  assert.equal(links.previous,null);
  const last=adjacent(readResearch(links.next),7);
  assert.equal(last.next,null);
  assert.equal(last.previous,researchHash(first));
  assert.equal(adjacent({...first,start:99,end:103},7).previous,"#research/Winter-2026/3-7");
});
