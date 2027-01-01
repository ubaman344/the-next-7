import { PrintReport } from "./PrintReport";
import { useState } from "react";
import { analyze } from "./Analysis";
import type { Company } from "./yc";

export function BatchReport({rows}: {rows: Company[]}) {
  const [busy,setBusy]=useState(false);
  const [complete,setComplete]=useState(false);
  const [result,setResult]=useState("");
  async function compare(){
    setBusy(true); setComplete(false); setResult("");
    try { setResult(await analyze(rows[0],"compare","",rows)); setComplete(true); }
    catch(e){ setResult(e instanceof Error ? e.message : "Could not compare companies."); }
    finally { setBusy(false); }
  }
  return <>
    <button type="button" className="primary" disabled={busy} onClick={compare}>
      {busy ? "Analyzing…" : "Analyze "+rows.length+" with Gemini"}
    </button>
    <small> One request using public directory data.</small>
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
