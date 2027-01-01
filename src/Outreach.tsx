import { useState } from "react";
import { Notebook } from "./Notebook";
import { dueNow, pipeline, stages } from "./records";

export function Outreach() {
  const [onlyDue, setOnlyDue] = useState(false);
  const now = new Date();
  const today = [now.getFullYear(), String(now.getMonth()+1).padStart(2,"0"), String(now.getDate()).padStart(2,"0")].join("-");
  const [query, setQuery] = useState("");
  const [error, setError] = useState(false);
  const [entries, setEntries] = useState(() => {
    try { return pipeline(localStorage); } catch { return null; }
  });
  function change(key: string, patch: {stage?: string; due?: string}) {
    try {
      const data = JSON.parse(localStorage.getItem(key) ?? "null");
      if (!data) throw Error("Missing record");
      localStorage.setItem(key, JSON.stringify({...data, ...patch}));
      setEntries(pipeline(localStorage));
      setError(false);
    } catch { setError(true); }
  }
  if (!entries) return <p>Browser storage unavailable.</p>;
  const visible = entries.filter(row => (!onlyDue || dueNow(row,today)) && row.name.toLowerCase().includes(query.trim().toLowerCase()));
  return <section className="pipeline">
    <h2>Outreach</h2>
    <p>Companies appear here when you add profile notes or edit a draft. Stored in this browser only.</p>
    <input type="search" placeholder="Find a company" aria-label="Find a company" value={query} onChange={e => setQuery(e.target.value)} />
    <button aria-pressed={onlyDue} onClick={() => setOnlyDue(!onlyDue)}>
      Due by today ({entries.filter(row => dueNow(row,today)).length})
    </button>
    {error && <p role="alert">Could not save your change.</p>}
    {!visible.length && <p>{entries.length ? "No matches." : "Open a company in Discover to begin."}</p>}
    {visible.map(row => <article key={row.key}>
      <h3>{row.name}</h3>
      <select aria-label={"Stage for " + row.name} value={row.stage} onChange={e => change(row.key,{stage:e.target.value})}>
        {stages.map(stage => <option key={stage}>{stage}</option>)}
      </select>
      <label>Follow up <input type="date" value={row.due}
        onChange={e => change(row.key,{due:e.target.value})} /></label>
      {dueNow(row,today) && <strong>{row.due < today ? "Overdue" : "Due today"}</strong>}
      <details><summary>Notes and drafts</summary><Notebook row={row} /></details>
    </article>)}
  </section>;
}
