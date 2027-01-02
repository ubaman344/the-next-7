import { Analysis } from "./Analysis";
import { Notebook } from "./Notebook";
import { useRef, useState } from "react";
import { profile, type Company } from "./yc";
import "./profile.css";

export function Profile({ row,shortcut=false }: { row: Company;shortcut?:boolean }) {
  const [task,setTask]=useState("brief");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  return <>
    <h3><button className="company-link" aria-haspopup="dialog"
      onClick={() => { setTask("brief");setOpen(true); ref.current?.showModal(); }}>{row.name}</button></h3>
    {shortcut && <button type="button" className="founder-shortcut" aria-haspopup="dialog" onClick={()=>{
      setTask(row.source && !row.domain?"founder":"team");setOpen(true);ref.current?.showModal();
    }}>Research founders</button>}
    <dialog onClose={() => {setOpen(false);if(ref.current)ref.current.scrollTop=0;}} className="profile" ref={ref} aria-label={row.name}>
      <header>
        <div><p className="metadata">{row.investor} · {row.period}</p><h2>{row.name}</h2></div>
        <button onClick={() => ref.current?.close()} aria-label="Close profile">Close ×</button>
      </header>
      <details className="company-details"><summary>Company details and source links</summary>
      <p>{row.description}</p>
      <dl>{[["Sector",row.industry],["Location",row.city],["Team",row.size],["Status",row.status],
        ["Category",row.category],["Directory launch",row.launched],
        ["Stage",row.stage],["Hiring",row.hiring ? "Hiring listed" : "Not confirmed"]].map(([label,value]) =>
        <div key={label}><dt>{label}</dt><dd>{value || "Not reported"}</dd></div>)}</dl>
      <nav aria-label="Sources">
        {row.site && <a href={row.site} target="_blank" rel="noreferrer">Website ↗</a>}
        <a href={profile(row)} target="_blank" rel="noreferrer">{row.source?"Investor portfolio":"YC profile"} ↗</a>
        <a href={"https://www.google.com/search?q=" + encodeURIComponent([row.name, row.domain, "founders site:linkedin.com/in"].join(" "))} target="_blank" rel="noreferrer">Find founders ↗</a>
        <a href={"https://www.google.com/search?q=" + encodeURIComponent([row.name, row.domain, "funding announcement"].join(" "))} target="_blank" rel="noreferrer">Funding news ↗</a>
        <a href={"https://www.google.com/search?q="+encodeURIComponent(row.name+" "+row.domain+" site:linkedin.com/company")} target="_blank" rel="noreferrer">Company LinkedIn ↗</a>
      </nav>
      <small>Directory data via {row.source?row.investor:"YC OSS"}. Verify founder names and funding against original sources.</small>
      </details>
      {open && <Analysis row={row} initialTask={task} />}
      {open && <Notebook row={row} />}
    </dialog>
  </>;
}
