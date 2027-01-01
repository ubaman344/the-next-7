import { PrintReport } from "./PrintReport";
import { useState } from "react";
import { analyze } from "./Analysis";
import type { Company } from "./yc";

export function BatchReport({rows}: {rows: Company[]}) {
  const [busy,setBusy]=useState(false);
  const key="tn7:compare:v2:"+JSON.stringify(rows.map(r=>[r.id,r.name,r.period,r.size,r.hiring,r.status,r.description]));
  const [saved,setSaved]=useState(()=>{
    try{return sessionStorage.getItem(key)||"";}catch{return "";}
  });
  const [complete,setComplete]=useState(!!saved);
  const [result,setResult]=useState(saved);
  async function compare(){
    setBusy(true); setComplete(false); setResult("");
    try {
      const text=await analyze(rows[0],"compare","",rows);
      setResult(text); setComplete(true); setSaved(text);
      try {sessionStorage.setItem(key,text);} catch { /* Storage may be disabled. */ }
    }
    catch(e){ setResult(e instanceof Error ? e.message : "Could not compare companies."); }
    finally { setBusy(false); }
  }
  return <>
    <button type="button" className="primary" disabled={busy} onClick={compare}>
      {busy ? "Analyzing…" : saved ? "Regenerate with Gemini" : "Analyze "+rows.length+" with Gemini"}
    </button>
    <small> One request using public directory data.</small>
    {saved && !complete && !busy && <button type="button" onClick={()=>{setComplete(true);setResult(saved);}}>Restore previous comparison</button>}
    {complete ? <article className="comparison report" aria-label="Gemini comparison">
      <h3>Outreach priorities</h3>
      <small>Gemini · Verify hypotheses before outreach</small>
      {result.split(/\r?\n/).map((line,i)=>{
        const text=line.trim();
        if(!text)return null;
        if(/^\d+[.)]\s+/.test(text))return <h4 key={i}>{text}</h4>;
        const label=/^(Evidence|Test|Unknowns|Missing evidence):/i.exec(text);
        return <p key={i}>{label?<><strong>{label[0]}</strong>{text.slice(label[0].length)}</>:text}</p>;
      })}
    </article> : result && <p role="alert">{result}</p>}
    {complete && <PrintReport title="Startup comparison" text={result} />}
  </>;
}
