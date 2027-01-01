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
import { linkedin } from "../src/drafts.ts";
test("LinkedIn uses the proposed experiment without private source notes", () => {
  const text = linkedin("Acme", {...blank, source:"private",experiment:"Test a guided demo."});
  assert.match(text, /guided demo/);
  assert.doesNotMatch(text, /private/);
});
import { proposal } from "../src/drafts.ts";
test("proposal waits for notes and excludes private drafts", () => {
  assert.equal(proposal("Acme", blank), "");
  const plan = proposal("Acme", {...blank, audience:"Developers", experiment:"Run a lab", observation:"No sandbox", email:"internal"});
  assert.match(plan, /Run a lab/);
  assert.doesNotMatch(plan, /internal/);
});
