import { useState } from "react";
import { quote, mergeSaved } from "./records";
import { Comparison } from "./Comparison";
import { Profile } from "./Profile";
import { BatchReport } from "./BatchReport";
import { selectRange } from "./request";
import { profile, type Company } from "./yc";
import "./preview.css";

export function ResearchPreview({ rows, start = 1, end = 5 }: {
  rows: Company[]; start?: number; end?: number;
}) {
  const items = selectRange(rows,start,end);
  return <Shortlist key={items.map(r=>r.id).join(",")} selected={items} start={start} end={end}/>;
}

function Shortlist({selected,start,end}:{selected:Company[];start:number;end:number}) {
  const [chosen,setChosen]=useState(()=>selected.slice(0,5).map(r=>r.id));
  const [notice,setNotice]=useState("");
  const picks=selected.filter(r=>chosen.includes(r.id));
  function save(){
    try{
      const before=JSON.parse(localStorage.getItem("tn7:saved")||"[]");
      const merged=mergeSaved(before,picks);
      localStorage.setItem("tn7:saved",JSON.stringify(merged));
      setNotice((merged.length-before.length)+" new bookmarks added. Find your shortlist in Saved.");
    }catch{setNotice("Could not update bookmarks. Check browser storage.");}
  }
  return (
    <section className="selection" aria-label="Research selection" aria-live="polite">
      <strong>{selected.length ? selected.length + " of " + (end - start + 1) + " requested startups" :
        "No companies match this request."}</strong>
      <p className="metadata">Public directory listings. Review the selection before requesting AI analysis.</p>
      {selected.length>0 && <div className="pick-tools">
        <strong>{chosen.length} of 5 selected</strong>
        <button type="button" onClick={()=>setChosen(chosen.length?[]:selected.slice(0,5).map(r=>r.id))}>{chosen.length?"Clear selection":"Select first five"}</button>
        <button type="button" disabled={!picks.length} onClick={save}>Save selected</button>
        <button type="button" disabled={!picks.length} onClick={()=>downloadShortlist(picks)}>Export shortlist CSV</button>
        <small role="status">{notice}</small>
      </div>}
      {picks.length>1 && <Comparison rows={picks}/>}
      {selected.length > 0 && <ol start={start}>
        {selected.map(row => (
          <li key={row.id}>
            <Profile row={row} shortcut/>
            <p className="metadata">{row.investor} · {row.industry} · {row.size ? "Team of "+row.size : "Team size unknown"}</p>
            {row.hiring && <small className="hiring-signal">Hiring listed · YC</small>}<p>{row.description}</p>
            {row.site && <a href={row.site} target="_blank" rel="noopener noreferrer">Website ↗</a>}
            <a href={profile(row)}
              target="_blank" rel="noopener noreferrer">{row.source?"Investor portfolio":"Directory source"} ↗</a>
            <label className="pick"><input type="checkbox" checked={chosen.includes(row.id)}
              disabled={chosen.length>=5 && !chosen.includes(row.id)}
              onChange={e=>setChosen(e.target.checked?[...chosen,row.id]:chosen.filter(id=>id!==row.id))}/>
              Compare {row.name}</label>
          </li>
        ))}
      </ol>}
      {picks.length>0 && <BatchReport key={picks.map(p=>p.id).join(",")} rows={picks}/>}
    </section>
  );
}

export function downloadShortlist(picks:Company[]){
    const data=[["Company","Investor","Batch or year","Industry","Team","Hiring","Website","Directory source"],
      ...picks.map(r=>[r.name,r.investor,r.period,r.industry,String(r.size||"Unknown"),r.hiring?"Listed":"Unconfirmed",r.site||"",profile(r)])];
    const blob=new Blob(["\uFEFF",data.map(line=>line.map(quote).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"});
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="the-next-7-shortlist.csv";a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }
