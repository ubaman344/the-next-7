import test from "node:test";
import assert from "node:assert/strict";
import {compareFacts} from "../src/compareFacts.ts";
test("count shared tags once per company, leave missing data unknown",()=>{
  const data=compareFacts([{tags:["AI","ai","Sales"],hiring:true,size:0},{tags:["sales"],size:4}]);
  assert.equal(data.shared,"sales (2)");
  assert.equal(data.hiring,1);
  assert.equal(data.companies[0][5],"Unknown");
  assert.equal(data.companies[1][6],"Unconfirmed");
  assert.match(data.companies[0][7],/Website/);
});
test("no inferred overlap when tags are absent",()=>{
  assert.equal(compareFacts([{},{}]).shared,"No shared tags listed");
});
