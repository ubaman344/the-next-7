export const fields = {
  founder: "Founder name",
  source: "Source link",
  observation: "Verified observation",
  audience: "Target customer",
  experiment: "Proposed growth experiment",
};
export type Notes = Record<keyof typeof fields | "email" | "linkedin" | "followup", string>;
export const blank: Notes = { founder:"", source:"", observation:"", audience:"", experiment:"", email:"", linkedin:"", followup:"" };
export const prefix = "tn7:notes:";

export function readNotes(key: string): Notes {
  const value = JSON.parse(localStorage.getItem(key) ?? "{}");
  const result = {...blank};
  for (const field of Object.keys(result) as (keyof Notes)[]) {
    if (typeof value?.[field] === "string") result[field] = value[field];
  }
  return result;
}

export const stages = ["Researching", "Ready", "Contacted", "Replied", "Meeting", "Closed"];
export function pipeline(storage: Storage) {
  const entries: {lastContact?:Omit<Contact,"note"|"reminder">;events:{at:string;action:string}[];founders:string[]; key: string; name: string; stage: string; due: string; id: number; slug: string}[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!key?.startsWith(prefix)) continue;
    try {
      const data = JSON.parse(storage.getItem(key) ?? "{}");
      if (typeof data.name !== "string") continue;
      const founders=[...new Set<string>([data.founder,...(Array.isArray(data.founders)?data.founders.map((p:{name?:string})=>p?.name):[])]
        .filter(n=>typeof n==="string" && n.trim()).map(n=>n.trim()))];
      entries.push({lastContact:contactChannels.includes(data.lastContact?.channel) && typeof data.lastContact?.date==="string" ? data.lastContact : undefined,events:Array.isArray(data.events)?data.events.filter((v:{action?:string;at?:string})=>typeof v?.action==="string" && typeof v.at==="string"):[],founders,key, id: data.id, slug: "yc-" + data.id, due: typeof data.due === "string" ? data.due : "", name: data.name, stage: stages.includes(data.stage) ? data.stage : stages[0]});
    } catch { continue; }
  }
  return entries.sort((a,b) => (a.due || "9999").localeCompare(b.due || "9999"));
}

export function dueNow(row: {stage:string; due:string}, today:string) {
  return row.stage !== "Closed" && !!row.due && row.due <= today;
}

export function workload(rows:{stage:string;due:string}[],today:string) {
  const open=rows.filter(r=>r.stage!=="Closed");
  return {open:open.length,late:open.filter(r=>r.due && r.due<today).length,
    today:open.filter(r=>r.due===today).length,unscheduled:open.filter(r=>!r.due).length};
}

export function localDay(date:Date,offset=0){
  const day=new Date(date.getFullYear(),date.getMonth(),date.getDate()+offset,12);
  return [day.getFullYear(),String(day.getMonth()+1).padStart(2,"0"),String(day.getDate()).padStart(2,"0")].join("-");
}

export function changedRecord(data:Record<string,unknown>,patch:{stage?:string;due?:string},at:string){
  const events=Array.isArray(data.events)?data.events:[];
  const action=patch.stage && patch.stage!==(data.stage||stages[0]) ? "Stage · "+patch.stage :
    patch.due!==undefined && patch.due!==(data.due||"") ? "Follow-up · "+(patch.due||"Cleared") : "";
  return {...data,...patch,events:action?[{at,action},...events].slice(0,30):events};
}

export function followup(company:string,notes:Notes){
  const greeting=notes.founder.trim() || company+" team";
  if(!notes.experiment.trim())return "";
  return "Hi "+greeting+",\n\nI wanted to follow up on this idea for "+company+": "+notes.experiment.trim()+
    "\n\nWould a short outline of the test and how to measure it be useful?";
}

export function inWindow(row:{stage:string;due:string},filter:string,today:string,week:string){
  if(!filter)return true;
  if(row.stage==="Closed")return false;
  switch(filter){
    case "Open":return true;
    case "Overdue":return !!row.due && row.due<today;
    case "Due today":return row.due===today;
    case "Next 7 days":return row.due>today && row.due<=week;
    case "Unscheduled":return !row.due;
    default:return dueNow(row,today);
  }
}

export const contactChannels=["Email","LinkedIn","Call","Meeting","Other"];
export const outcomes=["Awaiting reply","Interested","Meeting booked","Follow up later","Declined"];
export type Contact={channel:string;date:string;note:string;person?:string;outcome?:string;next?:string;reminder?:string};
export function recordContact(data:Record<string,unknown>,contact:Contact,now:Date){
  const {date,channel,note}=contact;
  const parsed=new Date(date+"T00:00:00Z");
  if(!contactChannels.includes(channel) || !Number.isFinite(+parsed) ||
     parsed.toISOString().slice(0,10)!==date || date>localDay(now) || note.length>500)
    throw Error("Invalid contact");
  const events=Array.isArray(data.events)?data.events:[];
  const {person="",next="",outcome="",reminder=""}=contact;
  if(person.length>120 || next.length>240 || (outcome && !outcomes.includes(outcome)))throw Error("Invalid details");
  if(reminder){
    const day=new Date(reminder+"T00:00:00Z");
    if(!Number.isFinite(+day) || day.toISOString().slice(0,10)!==reminder || reminder<localDay(now) || data.stage==="Closed")
      throw Error("Invalid follow-up");
  }
  const action=[channel,date,person.trim(),outcome,note.trim(),next.trim() && "Next: "+next.trim(),reminder && "Follow-up: "+reminder].filter(Boolean).join(" · ");
  const last=data.lastContact as Contact|undefined;
  if(reminder && last && last.date>date)throw Error("Older contact cannot change the current reminder");
  return {...data,due:reminder || data.due,lastContact:last && last.date>date ? last : {channel,date,person:person.trim(),outcome,next:next.trim()},
    events:[{at:now.toISOString(),action},...events].slice(0,30)};
}

type Lead=ReturnType<typeof pipeline>[number];
export function matchesLead(row:Lead,query:string,outcome:string,missing:boolean){
  const last=row.lastContact;
  if(outcome && last?.outcome!==outcome)return false;
  if(missing && (row.stage==="Closed" || !last || last.next?.trim()))return false;
  return [row.name,...row.founders,last?.person,last?.next].some(value=>
    typeof value==="string" && value.toLowerCase().includes(query.trim().toLowerCase()));
}

export function quote(value=""){
    const safe=/^[\s\u0000-\u001f]*[=+@-]/.test(value)?"'"+value:value;
    return '"'+safe.replaceAll('"','""')+'"';
  };
export function leadCsv(rows:Lead[]){
  const header=["Company","Stage","Follow-up","Contact date","Channel","Person","Outcome","Next action"];
  return [header,...rows.map(r=>[r.name,r.stage,r.due,r.lastContact?.date,r.lastContact?.channel,
    r.lastContact?.person,r.lastContact?.outcome,r.lastContact?.next])]
    .map(row=>row.map(quote).join(",")).join("\r\n");
}

export function selectedLeads<T extends {key:string}>(rows:T[],keys:string[]){
  const wanted=new Set(keys);
  return rows.filter(r=>wanted.has(r.key));
}
export function scheduleSelected(storage:Storage,rows:{key:string;due:string}[],date:string,now:Date){
  const parsed=new Date(date+"T00:00:00Z");
  if(!Number.isFinite(+parsed) || parsed.toISOString().slice(0,10)!==date || date<localDay(now))
    throw Error("Choose today or a later date.");
  let updated=0;
  for(const row of rows){
    try{
      const data=JSON.parse(storage.getItem(row.key)||"null");
      if(!data || data.stage==="Closed" || (data.due||"")!==row.due || row.due===date)continue;
      storage.setItem(row.key,JSON.stringify(changedRecord(data,{due:date},now.toISOString())));
      updated++;
    }catch{continue;}
  }
  return updated;
}
export function mergeSaved(before:string[],picks:{id?:number;domain:string}[]){
  if(!Array.isArray(before))throw Error("Invalid bookmarks");
  const ids=new Set(before);
  for(const row of picks)if(Number.isSafeInteger(row.id) && !(row.domain && ids.has(row.domain)))ids.add("yc:"+row.id);
  return [...ids];
}
