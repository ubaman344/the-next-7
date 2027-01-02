import test from "node:test";
import assert from "node:assert/strict";
import { dueNow, pipeline } from "../src/records.ts";
test("unrelated storage and damaged records are skipped, next follow-up comes first", () => {
  const records = {"tn7:saved":"[]", "tn7:notes:1":"bad", "tn7:notes:2":'{"name":"B","id":2}', "tn7:notes:3":'{"name":"C","id":3,"due":"2027-01-02"}'};
  const storage = {length:4, key:i=>Object.keys(records)[i], getItem:k=>records[k]};
  assert.deepEqual(pipeline(storage).map(r=>r.name), ["C","B"]);
});
test("follow-ups include today and overdue, exclude closed and undated records", () => {
  const today="2027-01-02";
  for(const [due,stage,expected] of [["","Ready",false],[today,"Ready",true],["2027-01-01","Replied",true],[today,"Closed",false],["2027-01-03","Meeting",false]])
    assert.equal(dueNow({due,stage},today),expected);
});
test("combine founder notes and reviewed records without duplicate names",()=>{
  const storage={length:1,key:()=>"tn7:notes:2",getItem:()=>JSON.stringify({name:"Demo",founder:"Lee",founders:[null,{name:"Lee"},{name:" Jo "}]})};
  assert.deepEqual(pipeline(storage)[0].founders,["Lee","Jo"]);
});
import {workload} from "../src/records.ts";
test("workload skips closed leads and distinguishes overdue and due today",()=>{
  const rows=["","2026-01-01","2026-01-02","2026-01-03"].map(due=>({stage:"Ready",due}));
  assert.deepEqual(workload([...rows,{stage:"Closed",due:"2025-12-31"}],"2026-01-02"),{open:4,late:1,today:1,unscheduled:1});
});
import {localDay} from "../src/records.ts";
test("local scheduling rolls over year end and leap days",()=>{
  assert.equal(localDay(new Date(2026,11,31,23),3),"2027-01-03");
  assert.equal(localDay(new Date(2024,1,28),1),"2024-02-29");
});
import {changedRecord} from "../src/records.ts";
test("changing a due date preserves research and avoids duplicate events",()=>{
  const r=changedRecord({reports:{team:"Jo"}},{due:"2027-01-02"},"2027-01-01");
  assert.equal(changedRecord(r,{due:"2027-01-02"},"later").events.length,1);
  assert.deepEqual(r.reports,{team:"Jo"});
});
import {followup,blank} from "../src/records.ts";
test("follow-ups require an experiment and exclude other notes",()=>{
  assert.equal(followup("Demo",blank),"");
  const text=followup("Demo",{...blank,founder:"Lee",experiment:"Offer a trial",email:"PRIVATE"});
  assert.ok(text.includes("Lee") && text.includes("Offer a trial") && !text.includes("PRIVATE"));
});
import {inWindow} from "../src/records.ts";
test("next week excludes today and closed records, includes day seven",()=>{
  const matches=(due,stage="Ready",filter="Next 7 days")=>inWindow({due,stage},filter,"2027-01-01","2027-01-08");
  assert.ok(matches("2027-01-08") && !matches("2027-01-09") && !matches("2027-01-01"));
  assert.ok(!matches("2027-01-02","Closed") && matches("","Ready","Unscheduled"));
  assert.ok(matches("2027-01-01","Ready","Due today") && !matches("","Ready","Overdue"));
});
import {recordContact} from "../src/records.ts";
test("backdating preserves latest contact, stage and due date",()=>{
  const now=new Date(2027,0,5);
  const current=recordContact({stage:"Ready",due:"2027-01-09"},{channel:"Email",date:"2027-01-04",note:"Sent demo"},now);
  const older=recordContact(current,{channel:"Call",date:"2027-01-03",note:"Intro"},now);
  assert.equal(older.lastContact.channel,"Email");
  assert.equal(older.stage,"Ready");assert.equal(older.due,"2027-01-09");
  assert.equal(older.events.length,2);
});
test("reject invalid and future contacts",()=>{
  for(const date of ["2027-02-29","2028-01-01",""])assert.throws(()=>recordContact({},{channel:"Email",date,note:""},new Date(2027,4,1)));
});
test("contact details preserve the stage and update reminders only when requested",()=>{
  const now=new Date(2027,0,3);
  const contact={date:"2027-01-02",channel:"Call",note:"Private",person:" Lee ",next:"Send outline",outcome:"Interested"};
  const saved=recordContact({due:"2027-01-05",stage:"Ready"},contact,now);
  assert.equal(saved.due,"2027-01-05");assert.equal(saved.lastContact.person,"Lee");
  assert.equal(saved.lastContact.next,"Send outline");assert.equal(saved.lastContact.note,undefined);
  assert.equal(recordContact(saved,{...contact,reminder:"2027-01-06"},now).due,"2027-01-06");
  for(const patch of [{outcome:"invalid"},{reminder:"2027-02-30"},{date:"2027-01-01",reminder:"2027-01-10"}])
    assert.throws(()=>recordContact(saved,{...contact,...patch},now));
});
import {matchesLead,leadCsv} from "../src/records.ts";
test("lead filters use the latest contact and skip uncontacted or closed leads for missing actions",()=>{
  const lead={name:"Example",founders:[],stage:"Ready",lastContact:{person:"Lee",outcome:"Interested",next:"Share demo"}};
  assert.ok(matchesLead(lead,"lee","Interested",false));
  assert.ok(matchesLead(lead,"demo","",false));
  assert.ok(!matchesLead(lead,"","Declined",false));
  assert.ok(!matchesLead(lead,"","",true));
  for(const stage of ["Ready","Closed"])assert.equal(matchesLead({...lead,stage,lastContact:{}},"","",true),stage==="Ready");
  assert.ok(!matchesLead({...lead,lastContact:undefined},"","",true));
});
test("CSV protects formula-like names, escapes quotes and excludes private records",()=>{
  const csv=leadCsv([{name:" =1+1",stage:"Ready",events:["PRIVATE"],reports:"PRIVATE",lastContact:{person:'Lee, "Jo"',note:"PRIVATE"}}]);
  assert.ok(csv.includes("' =1+1") && csv.includes('Lee, ""Jo""') && !csv.includes("PRIVATE"));
});
import {selectedLeads,scheduleSelected} from "../src/records.ts";
test("selection respects filtered order and excludes hidden leads",()=>{
  const rows=[{key:"b"},{key:"a"}];
  assert.deepEqual(selectedLeads(rows,["a","hidden","b"]),rows);
});
test("batch scheduling skips closed and changed dates while retaining notes",()=>{
  const data={a:{note:"ok"},b:{stage:"Closed"},c:{due:"2027-01-09"}};
  const store={getItem:k=>JSON.stringify(data[k]),setItem:(k,v)=>data[k]=JSON.parse(v)};
  const rows=Object.keys(data).map(key=>({key,due:""}));
  const now=new Date(2027,0,1);
  assert.throws(()=>scheduleSelected(store,rows,"2026-01-01",now));
  assert.equal(scheduleSelected(store,rows,"2027-01-05",now),1);
  assert.equal(data.a.note,"ok");assert.equal(data.a.events.length,1);
  assert.equal(data.c.due,"2027-01-09");assert.equal(data.b.due,undefined);
});
import {mergeSaved} from "../src/records.ts";
test("shortlists preserve existing domain and ID bookmarks without duplicates",()=>{
  const before=["example.org","yc:2"];
  assert.deepEqual(mergeSaved(before,[{id:1,domain:"example.org"},{id:2},{id:3},{id:3}]),[...before,"yc:3"]);
  assert.throws(()=>mergeSaved({},[]));
});
