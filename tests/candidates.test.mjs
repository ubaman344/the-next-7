import test from "node:test";
import assert from "node:assert/strict";
import {candidates} from "../src/candidates.ts";
test("keep founder roles separate and unknown fields empty",()=>{
  const people=candidates("Founders\nName: Patrick Collison\nRole: Founder/CEO\nPast Work: Not listed\nCustomer Discovery Question: Why?\n\nName: John Collison\nRole: Founder/President");
  assert.equal(people.length,2);
  assert.equal(people[0].work,"");
  assert.equal(people[1].role,"Founder/President");
  assert.equal(people[1].question,"");
});
test("unstructured output stays manual",()=>assert.deepEqual(candidates("No founders listed"),[]));
