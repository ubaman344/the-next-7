import { useState } from "react";
import { Notebook } from "./Notebook";
import { changedRecord, localDay, workload, dueNow, pipeline, stages } from "./records";

export function Outreach() {
  const [onlyDue, setOnlyDue] = useState(false);
  const now = new Date();
  const today = localDay(now);
  const [stage,setStage]=useState("");
  const [query, setQuery] = useState("");
  const [error, setError] = useState(false);
  const [entries, setEntries] = useState(() => {
    try { return pipeline(localStorage); } catch { return null; }
  });
  function change(key: string, patch: {stage?: string; due?: string}) {
    try {
      const data = JSON.parse(localStorage.getItem(key) ?? "null");
      if (!data) throw Error("Missing record");
      localStorage.setItem(key, JSON.stringify(changedRecord(data,patch,new Date().toISOString())));
      setEntries(pipeline(localStorage));
      setError(false);
    } catch { setError(true); }
  }
  if (!entries) return <p>Browser storage unavailable.</p>;
  const counts=workload(entries,today);
  const visible = entries.filter(row => (!onlyDue || dueNow(row,today)) && (!stage || row.stage===stage) && [row.name,...row.founders].some(name=>name.toLowerCase().includes(query.trim().toLowerCase())));
  return <section className="pipeline">
    <h2>Outreach</h2>
    <p>Companies appear here when you add profile notes or edit a draft. Stored in this browser only.</p>
    <div className="workload">
      {[[counts.open,"Open"],[counts.late,"Overdue"],[counts.today,"Due today"],[counts.unscheduled,"Unscheduled"]].map(([count,label])=>
        <div key={label}><strong>{count}</strong> {label}</div>)}
    </div>
    <div className="lead-tools"><input type="search" placeholder="Find company or founder" aria-label="Find company or founder" value={query} onChange={e => setQuery(e.target.value)} />
    <select aria-label="Filter by outreach stage" value={stage} onChange={e=>setStage(e.target.value)}>
      <option value="">All stages</option>
      {stages.map(s=><option key={s}>{s}</option>)}
    </select>
    <button aria-pressed={onlyDue} onClick={() => setOnlyDue(!onlyDue)}>
      Due by today ({entries.filter(row => dueNow(row,today)).length})
    </button>
    {(stage || query || onlyDue) && <button onClick={()=>{setStage("");setQuery("");setOnlyDue(false);}}>Clear filters</button>}
    </div><p role="status">Showing {visible.length} of {entries.length}</p>
    {error && <p role="alert">Could not save your change.</p>}
    {!visible.length && <p>{entries.length ? "No matches." : "Open a company in Discover to begin."}</p>}
    {visible.map(row => <article key={row.key}>
      <div className="lead-name"><h3>{row.name}</h3><small>{row.founders.join(" · ")}</small></div>
      <select aria-label={"Stage for " + row.name} value={row.stage} onChange={e => change(row.key,{stage:e.target.value})}>
        {stages.map(stage => <option key={stage}>{stage}</option>)}
      </select>
      <label>Follow up <input type="date" value={row.due}
        onChange={e => change(row.key,{due:e.target.value})} /></label>
      {row.stage!=="Closed" && <div className="quick-days">
        {[1,3,7].map(n=><button key={n} title={localDay(now,n)} aria-label={"Follow up with "+row.name+" in "+n+" days"}
          onClick={()=>change(row.key,{due:localDay(new Date(),n)})}>{n===1?"Tomorrow":"In "+n+" days"}</button>)}
      </div>}
      {dueNow(row,today) && <strong>{row.due < today ? "Overdue" : "Due today"}</strong>}
      {!!row.events.length && <details><summary>Activity ({row.events.length})</summary>
        {row.events.map((event,i)=><p key={i}>{new Date(event.at).toLocaleString()} · {event.action}</p>)}
      </details>}
      <details><summary>Notes and drafts</summary><Notebook row={row} onSaved={()=>setEntries(pipeline(localStorage))} /></details>
    </article>)}
  </section>;
}
