import { useState } from "react";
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
  const picks=selected.filter(r=>chosen.includes(r.id));
  return (
    <section className="selection" aria-label="Research selection" aria-live="polite">
      <strong>{selected.length ? selected.length + " of " + (end - start + 1) + " requested startups" :
        "No companies match this request."}</strong>
      <p className="metadata">YC OSS · Unofficial public listings. Review the selection before requesting AI analysis.</p>
      {selected.length>0 && <div className="pick-tools">
        <strong>{chosen.length} of 5 selected</strong>
        <button type="button" onClick={()=>setChosen(chosen.length?[]:selected.slice(0,5).map(r=>r.id))}>{chosen.length?"Clear selection":"Select first five"}</button>
      </div>}
      {selected.length > 0 && <ol start={start}>
        {selected.map(row => (
          <li key={row.id}>
            <Profile row={row}/>
            <p className="metadata">{row.industry} · {row.size ? "Team of "+row.size : "Team size unknown"}</p>
            <p>{row.description}</p>
            {row.site && <a href={row.site} target="_blank" rel="noopener noreferrer">Website ↗</a>}
            <a href={profile(row)}
              target="_blank" rel="noopener noreferrer">YC profile ↗</a>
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
