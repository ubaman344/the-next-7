import test from "node:test";
import assert from "node:assert/strict";
import { email } from "../src/drafts.ts";
import { blank } from "../src/records.ts";
test("draft only uses supplied observations", () => {
  assert.match(email("Acme", blank), /Hi Acme team,/);
  const draft = email("Acme", {...blank, founder:"Sam", observation:"Your trial includes a sandbox."});
  assert.match(draft, /Hi Sam,/);
  assert.match(draft, /trial includes a sandbox/);
});
