export const fields = {
  founder: "Founder name",
  source: "Source link",
  observation: "Verified observation",
  audience: "Target customer",
  experiment: "Proposed growth experiment",
};
export type Notes = Record<keyof typeof fields | "email" | "linkedin", string>;
export const blank: Notes = { founder:"", source:"", observation:"", audience:"", experiment:"", email:"", linkedin:"" };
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
  const entries: {founders:string[]; key: string; name: string; stage: string; due: string; id: number; slug: string}[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!key?.startsWith(prefix)) continue;
    try {
      const data = JSON.parse(storage.getItem(key) ?? "{}");
      if (typeof data.name !== "string") continue;
      const founders=[...new Set<string>([data.founder,...(Array.isArray(data.founders)?data.founders.map((p:{name?:string})=>p?.name):[])]
        .filter(n=>typeof n==="string" && n.trim()).map(n=>n.trim()))];
      entries.push({founders,key, id: data.id, slug: "yc-" + data.id, due: typeof data.due === "string" ? data.due : "", name: data.name, stage: stages.includes(data.stage) ? data.stage : stages[0]});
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
