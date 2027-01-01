import { channels, emailParts } from "./channels";
import { email, linkedin, proposal } from "./drafts";
import { PrintReport } from "./PrintReport";
import { useState } from "react";
import { followup, blank, fields, prefix, readNotes, type Notes } from "./records";
import type { Company } from "./yc";

export function Notebook({ row,onSaved }: { onSaved?:()=>void; row: Pick<Company, 'id' | 'name' | 'slug'> }) {
  const key = prefix + row.id;
  const [notes, setNotes] = useState(() => {
    try { return readNotes(key); } catch { return blank; }
  });
  const [notice, setNotice] = useState("Notes stay in this browser only.");
  function update(next: Notes) {
    setNotes(next);
    try {
      localStorage.setItem(key, JSON.stringify({...JSON.parse(localStorage.getItem(key) ?? "{}"), ...next, name: row.name, id: row.id}));
      onSaved?.();setNotice("Saved in this browser.");
    } catch {
      setNotice("Could not save. Copy your notes before closing.");
    }
  }
  const [pending,setPending]=useState<ReturnType<typeof channels>>(null);
  const plan = proposal(row.name, notes);
  return <section className="notebook">
    <h3>Research notes</h3>
    <small role="status">{notice}</small>
    {(Object.keys(fields) as (keyof typeof fields)[]).map(field =>
      <label key={field}>{fields[field]}
        <textarea rows={field === "observation" ? 3 : 1} value={notes[field]}
          onChange={event => update({...notes, [field]: event.target.value})} />
      </label>)}
    <button type="button" onClick={()=>{
      try{
        const pair=channels(JSON.parse(localStorage.getItem(key)||"{}").reports?.messages||"");
        setPending(pair);
        setNotice(pair?"Review both drafts below.":"Generate outreach drafts first. Use EMAIL: and LINKEDIN: on separate lines above each draft.");
      }catch{setPending(null);setNotice("Cannot read saved outreach drafts.");}
    }}>Preview saved AI drafts</button>
    {pending && <div>
      <strong>Email</strong><p className="report">{pending.email}</p>
      <strong>LinkedIn · {Array.from(pending.linkedin).length} characters</strong><p className="report">{pending.linkedin}</p>
      <button type="button" onClick={()=>{
        if((notes.email || notes.linkedin) && !confirm("Replace both current outreach drafts with this preview?"))return;
        update({...notes,...pending});setPending(null);
      }}>Use both in outreach</button>
      <button type="button" onClick={()=>setPending(null)}>Cancel</button>
    </div>}
    {(["email", "linkedin"] as const).map(channel => {
      const generate = {email, linkedin}[channel];
      const text = notes[channel] || generate(row.name, notes);
      const mail=channel==="email" && emailParts(text);
      return <details key={channel}>
        <summary>{channel === "email" ? "Email" : "LinkedIn"} draft</summary>
        <label>Review before sending · {text.length} characters
          <textarea rows={channel === "email" ? 9 : 5} value={text}
            onChange={e => update({...notes, [channel]: e.target.value})} />
        </label>
        <button onClick={async () => {
          try { await navigator.clipboard.writeText(text); setNotice("Draft copied."); }
          catch { setNotice("Select the draft and copy it manually."); }
        }}>Copy draft</button>
        {mail && (["subject","body"] as const).map(part=><button key={part} type="button" onClick={async()=>{
          try{await navigator.clipboard.writeText(mail[part]);setNotice("Copied "+part+".");}
          catch{setNotice("Select and copy the text manually.");}
        }}>Copy {part}</button>)}
        {notes[channel] && <button onClick={() => {
          if (confirm("Replace your edited draft with the latest notes?")) update({...notes,[channel]:""});
        }}>Rebuild from notes</button>}
      </details>;
    })}
    <details>
      <summary>Follow-up draft</summary>
      <p>Review the name and prior contact before using this draft. Nothing is sent.</p>
      <button type="button" disabled={!notes.experiment.trim()} onClick={()=>{
        if(!notes.followup || confirm("Replace the current follow-up?"))update({...notes,followup:followup(row.name,notes)});
      }}>Draft from experiment</button>
      <label>Follow-up message<textarea rows={6} value={notes.followup} onChange={e=>update({...notes,followup:e.target.value})}/></label>
      <button type="button" disabled={!notes.followup.trim()} onClick={async()=>{
        try{await navigator.clipboard.writeText(notes.followup);setNotice("Follow-up copied.");}
        catch{setNotice("Select the text to copy manually.");}
      }}>Copy follow-up</button>
    </details>
    <details>
      <summary>30-day proposal</summary>
      {!plan ? <p>Add an observation, target customer and experiment to prepare your proposal.</p> :
        <>
          <p style={{whiteSpace:"pre-line"}}>{plan}</p>
          <PrintReport title={row.name + " · Growth proposal"} text={plan} />
          <button className="primary" onClick={() => {
            const file = new Blob([plan], {type:"text/plain;charset=utf-8"});
            const a = document.createElement("a");
            a.href = URL.createObjectURL(file);
            a.download = row.slug + "-proposal.txt";
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 1000);
          }}>Download proposal (.txt)</button>
        </>}
    </details>
  </section>;
}
