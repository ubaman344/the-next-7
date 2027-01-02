import assert from "node:assert/strict";
import test from "node:test";
import { parseRequest, selectRange } from "../src/request.ts";
import { startups } from "../src/startups.ts";

test("default research request selects five distinct sample companies", () => {
  const q = parseRequest("Research the first 5 startups from YC Winter 2026");
  assert.deepEqual(q, {start: 1, end: 5, period: "Winter 2026"});
  assert.equal(new Set(selectRange(startups, q.start, q.end).map(s => s.slug)).size, 5);
});

test("ranges are inclusive, one-based and limited to available matches", () => {
  const q = parseRequest("Show 2–4 companies from YC Winter 2026");
  assert.deepEqual(selectRange(startups, q.start, q.end).map(s => s.name), ["Polymath","Autumn","Ashr"]);
  assert.equal(selectRange(startups, 5, 10).length, 2);
  assert.equal(selectRange(startups, 7, 10).length, 0);
});

test("unsupported constraints and invalid ranges are not silently dropped", () => {
  for (const q of ["0-3", "5-2", "first 0", "first 2 AI"]) {
    assert.equal(parseRequest("Research " + q + " startups from YC Winter 2026"), null);
  }
});
test("short batch codes and natural range order",()=>{
  for (const text of ["YC W26, companies 1–5","Compare YC Winter 2026: first 5 startups","Show 1 to 5 companies from YC W26"])
    assert.deepEqual(parseRequest(text),{period:"Winter 2026",start:1,end:5});
  assert.equal(parseRequest("YC S25 first 3")?.period,"Summer 2025");
  assert.equal(parseRequest("YC W26 first 3 in London"),null);
});
test("batch defaults and year-first requests",()=>{
  for(const text of ["YC W26","Research YC 2026 Winter","Y Combinator Winter 2026"])
    assert.deepEqual(parseRequest(text),{period:"Winter 2026",start:1,end:5});
});
test("single company and inclusive through ranges",()=>{
  assert.deepEqual(parseRequest("YC S25 company #7"),{period:"Summer 2025",start:7,end:7});
  assert.deepEqual(parseRequest("Show 2 through 8 companies from YC W26"),{period:"Winter 2026",start:2,end:8});
  for(const q of ["YC W26 company 0","YC W26 healthcare","YC W26 company 4 in LA"])assert.equal(parseRequest(q),null);
});
