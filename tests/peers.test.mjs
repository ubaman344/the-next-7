import test from "node:test";
import assert from "node:assert/strict";
import {peers} from "../src/peers.ts";
test("rank specific overlap and exclude self, inactive and generic matches",()=>{
  const a={id:1,industry:"B2B",category:"Sales",tags:["CRM","AI"]};
  const rows=[a,{...a,id:2,tags:[]},{...a,id:3},{...a,id:4,status:"Inactive"},{id:5,tags:["AI"]}];
  assert.deepEqual(peers(a,rows).map(p=>p.other.id),[3,2]);
});
