import test from "node:test";
import assert from "node:assert/strict";
import { matchingStartups, startups } from "../src/startups.ts";

const filters = { investor: "Y Combinator", period: "Winter 2026", industry: "",
  location: "", team: "", status: "" };

test("sample domains are unique and scoped to the correct investor and period", () => {
  assert.equal(new Set(startups.map(s => s.domain)).size, startups.length);
  assert.equal(matchingStartups(filters).length, 6);
  assert.equal(matchingStartups({...filters, investor: "Antler"}).length, 0);
  assert.equal(matchingStartups({...filters, period: "Summer 2026"}).length, 0);
});

test("industry, country, status and team range combine with year", () => {
  const query = {...filters, investor: "all investors", period: "2026", industry: "Developer tools",
    location: " usa ", team: "6–10", status: "Active"};
  assert.deepEqual(matchingStartups(query).map(s => s.name), ["Polymath"]);
  assert.equal(matchingStartups({...query, team: "201+"}).length, 0);
  assert.equal(matchingStartups({...query, status: "Public"}).length, 0);
});
test("company search matches partial domains and ignores casing", () => {
  assert.deepEqual(matchingStartups({...filters, query:" TURNStone.bo "}).map(s=>s.name), ["Turnstone"]);
});
