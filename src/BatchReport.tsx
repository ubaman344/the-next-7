import { ExperimentPlan } from "./ExperimentPlan";
import { PrintReport } from "./PrintReport";
import { useState } from "react";
import { analyze } from "./Analysis";
import { profile, type Company } from "./yc";

export function BatchReport({rows}: {rows: Company[]}) {
  const [focus,setFocus]=useState("General GTM");
  const [busy,setBusy]=useState(false);
  const key=JSON.stringify([focus,rows.map(r=>[r.id,r.name,r.investor,r.domain,r.period,r.size,r.status,r.description,r.industry,r.city,r.category])]);
  return <>
    <label className="compare-focus">Growth focus
      <select value={focus} disabled={busy} onChange={e=>setFocus(e.target.value)}>
        {["General GTM","Acquisition","Activation","Retention"].map(value=><option key={value}>{value}</option>)}
      </select>
    </label>
    <FocusedReport key={key} cacheKey={key} rows={rows} focus={focus} busy={busy} setBusy={setBusy}/>
  </>;
}

function FocusedReport({cacheKey,rows,focus,busy,setBusy}:{cacheKey:string;rows:Company[];focus:string;busy:boolean;setBusy:(value:boolean)=>void}) {
  const key="tn7:compare:v4:"+cacheKey;
  const [saved,setSaved]=useState(()=>{
    try{return sessionStorage.getItem(key)||"";}catch{return "";}
  });
  const [complete,setComplete]=useState(!!saved);
  const [result,setResult]=useState(saved);
  async function compare(){
    setBusy(true); setComplete(false); setResult("");
    try {
      const text=await analyze(rows[0],"compare",focus,rows);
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
    <small> One request using directory facts and your focus. Hiring is excluded from ranking.</small>
    {saved && !complete && !busy && <button type="button" onClick={()=>{setComplete(true);setResult(saved);}}>Restore previous comparison</button>}
    {complete ? <article className="comparison report" aria-label="Gemini comparison">
      <h3>Outreach priorities · {focus}</h3>
      <small>Gemini · Verify hypotheses before outreach</small>
      {result.split(/\r?\n/).map((line,i)=>{
        const text=line.trim();
        if(!text)return null;
        if(/^\d+[.)]\s+/.test(text))return <h4 key={i}>{text}</h4>;
        const label=/^(Evidence|Test|Metric|Unknowns|Missing evidence):/i.exec(text);
        return <p key={i}>{label?<><strong>{label[0]}</strong>{text.slice(label[0].length)}</>:text}</p>;
      })}
    </article> : result && <p role="alert">{result}</p>}
    {complete && <>
      <ExperimentPlan key={result} result={result} rows={rows} focus={focus}/>
      <details><summary>Check directory sources</summary>
        {rows.map(r=><a key={r.id} href={profile(r)} target="_blank" rel="noreferrer">{r.name} · {r.period} ↗</a>)}
      </details>
      <PrintReport title={"Startup comparison · "+focus} text={result+"\n\nDirectory sources\n"+rows.map(r=>r.name+" · "+profile(r)).join("\n")}/>
    </>}
  </>;
}
