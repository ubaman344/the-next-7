import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import assert from "node:assert/strict";
import { workspace } from "../worker/workspace.mjs";
test("SQL snapshot round trip rejects stale writes",async()=>{
  const sql=new DatabaseSync(":memory:");
  const db={prepare(query){
    const s=sql.prepare(query);
    let args=[];
    return {bind(...values){args=values;return this},run:()=>({meta:s.run(...args)}),first:()=>s.get()};
  }};
  const put=version=>workspace(new Request("https://example.org",{method:"PUT",body:JSON.stringify({version,records:{"tn7:saved":"[]"}})}),db);
  assert.equal((await put(0)).status,200);
  assert.equal((await put(0)).status,409);
  assert.equal((await put(1)).status,200);
  assert.equal((await put(1)).status,409);
  assert.equal((await (await workspace({method:"GET"},db)).json()).version,2);
  sql.close();
});
