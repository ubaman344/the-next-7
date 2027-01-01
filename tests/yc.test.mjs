import test from "node:test";
import assert from "node:assert/strict";
import { decodeCompanies, feedPath, profile } from "../src/yc.ts";

const record = {id: 42, slug: "demo", name: "Demo", batch: "Winter 2026", website: "https://www.example.org/start"};

test("batch URLs use fixed paths, and a year uses the combined feed", () => {
  assert.equal(feedPath(record.batch), "batches/winter-2026");
  assert.equal(feedPath("2025"), "companies/all");
  assert.throws(() => feedPath("../other"));
});

test("deduplicate by id, preserve feed order, ignore unrelated batches", () => {
  const rows = decodeCompanies([record, record, {...record, id: 2, batch: "Fall 2025"}, {...record, id: 9}], record.batch);
  assert.deepEqual(rows.map(r => r.id), [42, 9]);
  assert.equal(rows[0].site, record.website);
  assert.equal(rows[0].domain, "example.org");
});

test("missing or unsafe links fall back to profiles and initials", () => {
  const [row] = decodeCompanies([{...record, website: "javascript:alert(0)", small_logo_thumb_url: "https://example.org/a"}]);
  assert.equal(row.site, "");
  assert.equal(row.logo, "");
  assert.equal(profile(row), "https://www.ycombinator.com/companies/demo");
  assert.throws(() => decodeCompanies({}));
});
test("unreported hiring remains unknown", () => {
  const [company] = decodeCompanies([record]);
  assert.equal(company.hiring, undefined);
  assert.equal(decodeCompanies([{...record, isHiring: true}])[0].hiring, true);
});
test("launch is an ISO date only when a valid timestamp was supplied",()=>{
  const [r]=decodeCompanies([{...record,subindustry:"B2B -> Analytics",launched_at:1704067200}]);
  assert.equal(r.category,"Analytics");
  assert.equal(r.launched,"2024-01-01");
  assert.equal(decodeCompanies([record])[0].launched,undefined);
});
