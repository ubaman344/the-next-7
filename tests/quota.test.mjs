import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import assert from "node:assert/strict";
import { reserve } from "../worker/quota.mjs";
test("public AI limits reset by minute and UTC day",async()=>{
  const sql=new DatabaseSync(":memory:");
  const db={prepare(query){
    const s=sql.prepare(query);
    let args=[];
    return {bind(...values){args=values;return this},run:()=>({meta:s.run(...args)})};
  }};
  const call=(i,ip="local")=>reserve(db,new Request("https://example.org",{headers:{"CF-Connecting-IP":ip}}),i*60000);
  for(let i=0;i<3;i++)assert.ok(await call(0));
  assert.equal(await call(0),false);
  assert.ok(await call(1));assert.ok(await call(1));
  assert.equal(await call(2),false);
  for(let i=0;i<25;i++)assert.ok(await call(i+3,String(i)));
  assert.equal(await call(40,"another"),false);
  assert.ok(await call(1440));
  sql.close();
});
