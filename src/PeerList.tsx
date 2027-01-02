import { useMemo, useState } from "react";
import { useDirectory } from "./directory";
import { peers } from "./peers";
import { profile, type Company } from "./yc";

export function PeerList({row,selected,onChange}:{row:Company;selected:Company[];onChange:(items:Company[])=>void}) {
  const {rows,loading,failed,retry}=useDirectory("",true,"all investors");
  const [search,setSearch]=useState("");
  const matches=useMemo(()=>{
    const query=search.trim().toLowerCase();
    const candidates=query?rows.filter(r=>[r.name,r.domain,r.industry,...(r.tags||[])].some(t=>t.toLowerCase().includes(query)))
      .map(other=>({other,reasons:["Directory search"]})):peers(row,rows);
    const seen=new Set([row.name.toLowerCase()]);
    return [...selected.map(other=>({other,reasons:["Selected"]})),...candidates].filter(({other})=>{
      const name=other.name.toLowerCase();
      if(seen.has(name) || other.id===row.id || (row.domain && other.domain===row.domain))return false;
      seen.add(name);return true;
    }).slice(0,8);
  },[row,rows,search,selected]);
  if(loading && !rows.length)return <p role="status">Finding similar companies across portfolios…</p>;
  if(failed)return <button onClick={retry}>Retry directory</button>;

  return <div>
    <label>Search alternatives <input type="search" placeholder="Company, domain or sector" value={search} onChange={e=>setSearch(e.target.value)}/></label>
    {!matches.length && <p>No suggested matches. Search by name or sector.</p>}
    <p>Check buyer overlap before assuming competition. {loading?"Loading more listings…":""}</p>
    {matches.map(({other,reasons})=>{
      const checked=selected.some(p=>p.id===other.id);
      return <div className="peer-row" key={other.id}>
        <label><input type="checkbox" checked={checked} disabled={!checked && selected.length>=3}
          onChange={()=>onChange(checked?selected.filter(p=>p.id!==other.id):[...selected,other])}/> {other.name}</label>
        <small>{reasons.join(", ")}</small>
        <a href={profile(other)} target="_blank" rel="noreferrer">{other.investor} · {other.period} ↗</a>
      </div>;
    })}
  </div>;
}
