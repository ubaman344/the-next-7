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
import {putList} from "../src/saved.ts";
test("shortlist updates preserve order, reject conflicting names and leave originals intact",()=>{
  const first=putList([]," AI teams ",[3,1]);
  assert.throws(()=>putList(first,"ai TEAMS",[2]));
  const renamed=putList(first,"Demo",[3,1],"AI teams");
  assert.deepEqual(putList(renamed,"Demo",[2,4],"Demo"),[{name:"Demo",ids:[2,4]}]);
  assert.deepEqual(first,[{name:"AI teams",ids:[3,1]}]);
  for(const ids of [[],[1,1],[1,2,3,4,5,6],["1"]])assert.throws(()=>putList([],"Demo",ids));
});
