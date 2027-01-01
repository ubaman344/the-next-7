import { useState } from "react";
import { PrintReport } from "./PrintReport";
import { profile, type Company } from "./yc";

const titles:Record<string,string>={messages:"Outreach drafts",team:"YC founder lookup",brief:"Market brief",site:"Website audit",founder:"Founder brief",competitors:"Competitor comparison",gtm:"Growth opportunities",proposal:"Proposal"};
export function ResearchPack({row,reports,history}:{row:Company;reports:Record<string,string>;history:Record<string,{date:string;references?:string[]}>}) {
  const [chosen,setChosen]=useState<string[]>([]);
  const available=Object.keys(titles).filter(k=>reports[k]?.trim());
  if(!available.length)return null;
  const sections=available.filter(k=>chosen.includes(k)).map(k=>[
    titles[k],history[k]?.date && new Date(history[k].date).toLocaleDateString(),
    reports[k],...(history[k]?.references??[])
  ].filter(Boolean).join("\n"));
  return <details>
    <summary>Print a research pack</summary>
    <p>Review each report for personal details before sharing. Raw inputs and private notes are excluded.</p>
    {available.map(k=><div key={k}><label><input type="checkbox" checked={chosen.includes(k)}
      onChange={e=>setChosen(e.target.checked?[...chosen,k]:chosen.filter(id=>id!==k))}/> {titles[k]}</label></div>)}
    {!!sections.length && <PrintReport title={row.name+" · Research"} text={[
      "AI-assisted research · Verify claims before use.",profile(row),row.domain,...sections
    ].filter(Boolean).join("\n\n")}/>}
  </details>;
}
