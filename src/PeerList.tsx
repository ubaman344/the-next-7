import { useMemo } from "react";
import { useDirectory } from "./directory";
import { peers } from "./peers";
import { profile, type Company } from "./yc";

export function PeerList({row,selected,onChange}:{row:Company;selected:Company[];onChange:(items:Company[])=>void}) {
  const {rows,loading,failed,retry}=useDirectory("",true,"all investors");
  const matches=useMemo(()=>peers(row,rows),[row,rows]);
  if(loading)return <p role="status">Finding similar companies across portfolios…</p>;
  if(failed)return <button onClick={retry}>Retry directory</button>;
  if(!matches.length)return <p>No specific category or tag overlap found.</p>;
  return <div>
    <p>Check buyer overlap before assuming competition. Shortlist up to three.</p>
    {matches.map(({other,reasons})=>{
      const checked=selected.some(p=>p.id===other.id);
      return <div className="peer-row" key={other.id}>
        <label><input type="checkbox" checked={checked} disabled={!checked && selected.length>=3}
          onChange={()=>onChange(checked?selected.filter(p=>p.id!==other.id):[...selected,other])}/> {other.name}</label>
        <small>Shared · {reasons.join(", ")}</small>
        <a href={profile(other)} target="_blank" rel="noreferrer">{other.investor} · {other.period} ↗</a>
      </div>;
    })}
  </div>;
}
