import { useRef } from "react";
import { profile, type Company } from "./yc";
import "./profile.css";

export function Profile({ row }: { row: Company }) {
  const ref = useRef<HTMLDialogElement>(null);
  return <>
    <h3><button className="company-link" aria-haspopup="dialog"
      onClick={() => ref.current?.showModal()}>{row.name}</button></h3>
    <dialog className="profile" ref={ref} aria-label={row.name}>
      <header>
        <div><p className="metadata">YC · {row.period}</p><h2>{row.name}</h2></div>
        <button onClick={() => ref.current?.close()} aria-label="Close profile">Close ×</button>
      </header>
      <p>{row.description}</p>
      <dl>{[["Sector",row.industry],["Location",row.city],["Team",row.size],["Status",row.status]].map(([label,value]) =>
        <div key={label}><dt>{label}</dt><dd>{value || "Not reported"}</dd></div>)}</dl>
      <nav aria-label="Sources">
        {row.site && <a href={row.site} target="_blank" rel="noreferrer">Website ↗</a>}
        <a href={profile(row)} target="_blank" rel="noreferrer">YC profile ↗</a>
      </nav>
    </dialog>
  </>;
}
