import { candidates } from "./candidates";
import { useState } from "react";
import { prefix } from "./records";
import { profile, type Company } from "./yc";

const labels = {name:"Name",role:"Role",source:"Public source URL",bio:"Public work history or interview excerpt",date:"Checked on"};
import { founderEvidence, type Founder } from "./founderEvidence";
const empty:Founder = {name:"",role:"",source:"",bio:"",date:""};

export function Founders({row, useEvidence, target,report,recipient}:{recipient:string;row:Company; report?:string; target:(text:string)=>void; useEvidence:(text:string)=>void}) {
  const key=prefix+row.id;
  const [people,setPeople]=useState<Founder[]>(()=>{
    try { return JSON.parse(localStorage.getItem(key)||"{}").founders || []; }
    catch { return []; }
  });
  const [error,setError]=useState("");
  function save(next:Founder[]){
    if(recipient && !next.some(p=>{
      try{return founderEvidence([p])===recipient;}catch{return false;}
    }))target("");
    setPeople(next);
    try {
      const current=JSON.parse(localStorage.getItem(key)||"{}");
      localStorage.setItem(key,JSON.stringify({...current,id:row.id,name:row.name,founders:next}));
      setError("");
    } catch { setError("Changes could not be saved."); }
  }
  const suggestions=candidates(report||"");
  return <>
    {report && <section className="team-review">
      <strong>Review founder matches</strong>
      <p>Check against the <a href={(row.source && row.site || profile(row))} target="_blank" rel="noreferrer">original source ↗</a> before saving.</p>
      {!suggestions.length && <p>No labeled matches. Check the full report below or add a founder manually.</p>}
      {suggestions.map((person,i)=><article key={i}>
        <strong>{person.name}</strong> · {person.role || "Role unknown"}
        {person.work && <p>Reported work · {person.work}</p>}
        <p>{["site:linkedin.com/in","founder interview"].map(term=>
          <a key={term} href={"https://www.google.com/search?q="+encodeURIComponent('"'+person.name+'" '+row.name+" "+term)}
            target="_blank" rel="noreferrer">{term.startsWith("site")?"Find LinkedIn profile ↗":"Find interviews ↗"}</a>)}</p>
        {people.some(p=>p.name.trim().toLowerCase()===person.name.toLowerCase()) ?
          <p>Already in Founders and sources</p> :
          <button type="button" onClick={()=>{
            if(!confirm("Have you checked "+person.name+" and their role at the original source? Only name and role will be added."))return;
            save([...people,{name:person.name,role:person.role,source:(row.source && row.site || profile(row)),
              date:new Date().toISOString().slice(0,10),bio:person.name+" · "+(person.role||"Listed founder")}]);
          }}>Save checked founder</button>}
        {person.question && <p>Suggested question · {person.question}</p>}
      </article>)}
    </section>}
    {error && <p role="alert">{error}</p>}
    <details className="founders">
    <summary>Founders and sources ({people.length})</summary>
    <small>Keep professional facts with their source. Nothing here goes to Gemini until you choose evidence and generate a report.</small>
    {people.map((person,index)=><fieldset key={index}>
      <legend>Founder {index+1}</legend>
      {(Object.keys(labels) as (keyof Founder)[]).map(field=>{
        const change=(value:string)=>save(people.map((p,i)=>i===index?{...p,[field]:value}:p));
        return <label key={field}>{labels[field]}
          {field==="bio" ? <textarea value={person.bio} rows={3} maxLength={1500} onChange={e=>change(e.target.value)}/> :
          <input type={field==="date"?"date":field==="source"?"url":"text"} maxLength={400} value={person[field]} onChange={e=>change(e.target.value)}/>}
        </label>;
      })}
      <button type="button" onClick={()=>{
        try {const text=founderEvidence([person]);setError("");useEvidence(text);}
        catch(e){setError((e as Error).message);}
      }}>Brief this founder</button>
      <button type="button" onClick={()=>{
        try {const text=founderEvidence([person]);setError("");target(text);}
        catch(e){setError((e as Error).message);}
      }}>Prepare proposal for this founder</button>
      <button onClick={()=>{if(confirm("Remove this founder record?"))save(people.filter((_,i)=>i!==index));}}>Remove</button>
    </fieldset>)}

    <button onClick={()=>save([...people,{...empty,date:new Date().toISOString().slice(0,10)}])}>Add founder</button>
    <button type="button" onClick={()=>save([...people,{...empty,source:(row.source && row.site || profile(row)),date:new Date().toISOString().slice(0,10)}])}>Add from source</button>
    <a href={(row.source && row.site || profile(row))} target="_blank" rel="noreferrer">Check source ↗</a>
    {people.length>0 && <button onClick={()=>{
      try {const text=founderEvidence(people);setError("");useEvidence(text);}
      catch(e){setError((e as Error).message);}
    }}>Prepare founder brief</button>}
  </details></>;
}
