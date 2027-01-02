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
