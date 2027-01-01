import test from "node:test";
import assert from "node:assert/strict";
import {channels} from "../src/channels.ts";
test("email keeps subject and body, LinkedIn stays separate",()=>{
  assert.deepEqual(channels("EMAIL:\r\nSubject: Hi\r\n\r\nHello\r\nLINKEDIN:\r\nConnect?"),
    {email:"Subject: Hi\n\nHello",linkedin:"Connect?"});
});
test("do not split ambiguous channel drafts",()=>{
  for(const s of ["plain text","EMAIL:\nTest\nLINKEDIN:","LINKEDIN:\nHi\nEMAIL:\nTest","EMAIL:\na\nEMAIL:\nb"])assert.equal(channels(s),null);
});
import {emailParts} from "../src/channels.ts";
test("split only a leading subject and preserve paragraph breaks",()=>{
  assert.deepEqual(emailParts("Subject: Demo: test\n\nHi\n\nAman"),{subject:"Demo: test",body:"Hi\n\nAman"});
  assert.equal(emailParts("Subject: Only"),null);
  assert.equal(emailParts("Hi\nSubject: quoted"),null);
});
