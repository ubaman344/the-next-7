import { useState } from "react";
import type {Company} from "./yc";
import {prefix,localDay} from "./records";

const kinds=["Funding round","User traction","Growth target","LinkedIn followers","Founder followers","Posting activity","Launch or hiring","Other public evidence"];
type Fact={kind:string;value:string;date:string;source:string};
export function Signals({row,apply}:{row:Company;apply:(text:string)=>void}){
  const key=prefix+row.id;
  const [facts,setFacts]=useState<Fact[]>(()=>{
    try{return JSON.parse(localStorage.getItem(key)||"{}").signals||[];}catch{return [];}
  });
  const [picked,setPicked]=useState<number[]>([]);
  const [error,setError]=useState("");
  function save(next:Fact[]){
    try{
      const current=JSON.parse(localStorage.getItem(key)||"{}");
      localStorage.setItem(key,JSON.stringify({...current,id:row.id,name:row.name,signals:next}));
      setFacts(next);setPicked([]);setError("");return true;
    }catch{setError("Cannot save on this device.");return false;}
  }
  return <details className="signals">
    <summary>Funding, users and social activity ({facts.length})</summary>
    <p>Record public observations only. Include the founder or company name, units and reporting period. Select entries to review before sending them to Gemini.</p>
    <form onSubmit={e=>{
      e.preventDefault();
      const form=e.currentTarget, fields=new FormData(form);
      const url=URL.parse(String(fields.get("source")));
      const value=String(fields.get("value")).trim();
      if(!value || !url || !["http:","https:"].includes(url.protocol) || url.username || url.password){
        setError("Enter an observation and a public web address.");return;
      }
      url.search="";url.hash="";
      if(save([...facts,{kind:String(fields.get("kind")),date:String(fields.get("date")),source:url.href,value}]))form.reset();
    }}>
      <label>Evidence type<select name="kind">{kinds.map(k=><option key={k}>{k}</option>)}</select></label>
      <label>Observed on<input type="date" name="date" required max={localDay(new Date())} defaultValue={localDay(new Date())}/></label>
      <label>Public source URL (query and fragment removed)<input type="url" maxLength={500} required name="source"/></label>
      <label>Observation<textarea required name="value" maxLength={600} rows={2}/></label>
      <button type="submit">Save observation</button>
    </form>
    {error && <p role="alert">{error}</p>}
    {facts.map((f,i)=><div key={i}>
      <label><input type="checkbox" checked={picked.includes(i)} onChange={e=>setPicked(e.target.checked?[...picked,i]:picked.filter(n=>n!==i))}/> {f.kind} · {f.date}</label>
      <p>{f.value}</p>
      {/^https?:\/\//i.test(f.source) && <a href={f.source} target="_blank" rel="noreferrer">Source ↗</a>}
      <button type="button" onClick={()=>{if(confirm("Remove this observation?"))save(facts.filter((_,n)=>n!==i));}}>Remove</button>
    </div>)}
    {!!facts.length && <button type="button" disabled={!picked.length} onClick={()=>apply(picked.map(i=>{
      const f=facts[i];return f.kind+" · "+f.date+" · "+f.value+" · "+f.source;
    }).join("\n"))}>Review selected evidence for GTM</button>}
  </details>;
}
