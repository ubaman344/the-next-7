import test from "node:test";
import assert from "node:assert/strict";
import {lookupTerm,rankMatches} from "../src/lookup.ts";
test("normalize directory links without private URL parameters",()=>{
  assert.equal(lookupTerm("https://www.stripe.com/pay?secret=1"),"stripe.com");
  assert.equal(lookupTerm("https://www.ycombinator.com/companies/gru-space"),"gru-space");
  assert.equal(lookupTerm("YC W26 first 2 in London"),"");
  assert.equal(lookupTerm("Find GRU Space"),"GRU Space");
});
test("exact names outrank prefixes and substring matches",()=>{
  const rows=["My Demo","Demo Labs","Demo"].map(name=>({name,slug:"",domain:""}));
  assert.deepEqual(rankMatches(rows,"demo").map(r=>r.name),["Demo","Demo Labs","My Demo"]);
});
