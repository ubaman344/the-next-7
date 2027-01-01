import { email } from "./drafts";
import { useState } from "react";
import { blank, fields, prefix, readNotes, type Notes } from "./records";
import type { Company } from "./yc";

export function Notebook({ row }: { row: Company }) {
  const key = prefix + row.id;
  const [notes, setNotes] = useState(() => {
    try { return readNotes(key); } catch { return blank; }
  });
  const [notice, setNotice] = useState("Notes stay in this browser only.");
  function update(next: Notes) {
    setNotes(next);
    try {
      localStorage.setItem(key, JSON.stringify({...next, name: row.name, id: row.id}));
      setNotice("Saved in this browser.");
    } catch {
      setNotice("Could not save. Copy your notes before closing.");
    }
  }
  return <section className="notebook">
    <h3>Research notes</h3>
    <small role="status">{notice}</small>
    {(Object.keys(fields) as (keyof typeof fields)[]).map(field =>
      <label key={field}>{fields[field]}
        <textarea rows={field === "observation" ? 3 : 1} value={notes[field]}
          onChange={event => update({...notes, [field]: event.target.value})} />
      </label>)}
    <details>
      <summary>Email draft</summary>
      <label>Review before sending
        <textarea rows={9} value={notes.email || email(row.name, notes)}
          onChange={e => update({...notes, email: e.target.value})} />
      </label>
      {notes.email && <button onClick={() => { if (confirm("Replace your edited draft with the latest notes?")) update({...notes,email:""}); }}>Rebuild from notes</button>}
    </details>
  </section>;
}
