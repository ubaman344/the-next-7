import test from "node:test";
import assert from "node:assert/strict";
import { greetingAt } from "../src/greeting.ts";

test("greetings switch at local noon and 5 pm", () => {
  for (const [hour, minute, expected] of [
    [0, 0, "morning"], [11, 59, "morning"], [12, 0, "afternoon"],
    [16, 59, "afternoon"], [17, 0, "evening"], [23, 59, "evening"],
  ]) {
    assert.equal(greetingAt(new Date(2027, 0, 1, hour, minute)).period, expected);
  }
});

test("date rolls over at local midnight with the mockup format", () => {
  const date = new Date(2026, 11, 31, 23, 59);
  assert.equal(greetingAt(date).label, "Thursday, 31 December 2026");
  date.setMinutes(60);
  assert.equal(greetingAt(date).label, "Friday, 1 January 2027");
});
