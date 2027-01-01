import test from "node:test";
import assert from "node:assert/strict";
import {putView,removeView} from "../src/views.ts";
test("renaming retains default and deletion clears it",()=>{
  const filters={query:"Lee",missing:true};
  const state=putView({items:[],preferred:""},"Priority",filters);
  assert.throws(()=>putView(state," priority ",filters));
  const next=putView({...state,preferred:"Priority"},"Active",filters,"Priority");
  assert.equal(next.preferred,"Active");assert.deepEqual(next.items[0].filters,filters);
  assert.deepEqual(removeView(next,"Active"),{items:[],preferred:""});
});
