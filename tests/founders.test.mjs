import test from "node:test";
import assert from "node:assert/strict";
import {founderEvidence} from "../src/founderEvidence.ts";
const ada={name:"Ada",role:"CEO",source:"https://example.com/bio?token=omit",bio:"Sales",date:"2026-12-01"};
test("separate founder references exclude URL parameters",()=>{
  const text=founderEvidence([ada,{...ada,name:"Lee"}]);
  assert.match(text,/\[F2\] Lee/);assert.ok(!text.includes("omit"));
});
test("reject empty evidence and non-web sources",()=>{
  assert.throws(()=>founderEvidence([{...ada,bio:""}]));
  assert.throws(()=>founderEvidence([{...ada,source:"file:///private"}]));
});
