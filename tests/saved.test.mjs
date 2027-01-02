import test from "node:test";
import assert from "node:assert/strict";
import {defaults,filterSaved} from "../src/saved.ts";
const a={name:"Zoo",domain:"zoo.test",city:"Delhi",period:"Winter 2026",industry:"B2B",size:0,tags:["CRM"],hiring:true};
const b={...a,name:"Acme",period:"Fall 2025",size:4,hiring:false,tags:[]};
test("saved filters intersect without changing bookmarks",()=>{
  const rows=[a,b];
  for(const query of ["zoo","DELHI"," crm "])assert.deepEqual(filterSaved(rows,{...defaults,query,hiring:true,batch:a.period,industry:a.industry}),[a]);
  assert.deepEqual(filterSaved(rows,{...defaults,batch:b.period,hiring:true}),[]);
  for(const sort of ["Name","Largest team","Smallest team"])assert.deepEqual(filterSaved(rows,{...defaults,sort}),[b,a]);
  assert.deepEqual(rows,[a,b]);
});
import {picksFor} from "../src/saved.ts";
test("compare across batches in selection order, dropping duplicates and removed bookmarks",()=>{
  const saved=Array.from({length:8},(_,id)=>({id,period:id%2?"Summer 2025":"Winter 2026"}));
  assert.deepEqual(picksFor(saved,[9,2,2,1,7,4,3,5]).map(r=>r.id),[2,1,7,4,3]);
  assert.deepEqual(picksFor([], [1]),[]);
});
