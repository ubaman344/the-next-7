import { Analysis } from "./Analysis";
import { Notebook } from "./Notebook";
import { useRef, useState } from "react";
import { profile, type Company } from "./yc";
import "./profile.css";

export function Profile({ row }: { row: Company }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  return <>
    <h3><button className="company-link" aria-haspopup="dialog"
      onClick={() => { setOpen(true); ref.current?.showModal(); }}>{row.name}</button></h3>
    <dialog onClose={() => setOpen(false)} className="profile" ref={ref} aria-label={row.name}>
      <header>
        <div><p className="metadata">YC · {row.period}</p><h2>{row.name}</h2></div>
        <button onClick={() => ref.current?.close()} aria-label="Close profile">Close ×</button>
      </header>
      <p>{row.description}</p>
      <dl>{[["Sector",row.industry],["Location",row.city],["Team",row.size],["Status",row.status],
        ["Category",row.category],["Directory launch",row.launched],
        ["Stage",row.stage],["Hiring",row.hiring ? "Hiring listed" : "Not confirmed"]].map(([label,value]) =>
        <div key={label}><dt>{label}</dt><dd>{value || "Not reported"}</dd></div>)}</dl>
      <nav aria-label="Sources">
        {row.site && <a href={row.site} target="_blank" rel="noreferrer">Website ↗</a>}
        <a href={profile(row)} target="_blank" rel="noreferrer">YC profile ↗</a>
        <a href={"https://www.google.com/search?q=" + encodeURIComponent([row.name, row.domain, "founders site:linkedin.com/in"].join(" "))} target="_blank" rel="noreferrer">Find founders ↗</a>
        <a href={"https://www.google.com/search?q=" + encodeURIComponent([row.name, row.domain, "funding announcement"].join(" "))} target="_blank" rel="noreferrer">Funding news ↗</a>
      </nav>
      <small>Directory data via YC OSS. Verify founder names and funding against original sources.</small>
      {open && <Analysis row={row} />}
      {open && <Notebook row={row} />}
    </dialog>
  </>;
}
