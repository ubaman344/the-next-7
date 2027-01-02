import test from "node:test";
import assert from "node:assert/strict";
import {suggestion,attachPlan} from "../src/experiments.ts";
test("match exact names in ranked order and reject ambiguous headings",()=>{
  const result="1. Demo Plus\nTest: Other\n2. Demo\nTest: Trial\nMetric: Conversion";
  assert.deepEqual(suggestion(result,"Demo"),{test:"Trial",metric:"Conversion"});
  assert.equal(suggestion(result+"\n3. Demo\nTest: Other","Demo").test,"");
  assert.equal(suggestion(result,"De").test,"");
});
test("keep notes and outreach stage; require both experiment fields",()=>{
  const before={stage:"Ready",email:"draft"};
  const saved=attachPlan(before,"Retention"," Reminder ","7-day return rate");
  assert.equal(saved.email,"draft");assert.equal(saved.stage,"Ready");
  assert.equal(saved.study.test,"Reminder");
  assert.throws(()=>attachPlan(before,"Retention"," ","Metric"));
});
