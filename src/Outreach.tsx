import { useState } from "react";
import { pipeline, stages } from "./records";

export function Outreach() {
  const [query, setQuery] = useState("");
  const [error, setError] = useState(false);
  const [entries, setEntries] = useState(() => {
    try { return pipeline(localStorage); } catch { return null; }
  });
  function change(key: string, stage: string) {
    try {
      const data = JSON.parse(localStorage.getItem(key) ?? "null");
      if (!data) throw Error("Missing record");
      localStorage.setItem(key, JSON.stringify({...data, stage}));
      setEntries(pipeline(localStorage));
      setError(false);
    } catch { setError(true); }
  }
  if (!entries) return <p>Browser storage unavailable.</p>;
  const visible = entries.filter(row => row.name.toLowerCase().includes(query.trim().toLowerCase()));
  return <section className="pipeline">
    <h2>Outreach</h2>
    <p>Companies appear here when you add profile notes or edit a draft. Stored in this browser only.</p>
    <input type="search" placeholder="Find a company" aria-label="Find a company" value={query} onChange={e => setQuery(e.target.value)} />
    {error && <p role="alert">Could not save your change.</p>}
    {!visible.length && <p>{entries.length ? "No matches." : "Open a company in Discover to begin."}</p>}
    {visible.map(row => <article key={row.key}>
      <h3>{row.name}</h3>
      <select aria-label={"Stage for " + row.name} value={row.stage} onChange={e => change(row.key,e.target.value)}>
        {stages.map(stage => <option key={stage}>{stage}</option>)}
      </select>
    </article>)}
  </section>;
}
