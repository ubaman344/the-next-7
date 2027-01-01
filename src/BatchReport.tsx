import { PrintReport } from "./PrintReport";
import { useState } from "react";
import { analyze } from "./Analysis";
import type { Company } from "./yc";

export function BatchReport({rows}: {rows: Company[]}) {
  const [busy,setBusy]=useState(false);
  const [complete,setComplete]=useState(false);
  const [result,setResult]=useState("");
  async function compare(){
    setBusy(true); setComplete(false);
    try { setResult(await analyze(rows[0],"compare","",rows)); setComplete(true); }
    catch(e){ setResult(e instanceof Error ? e.message : "Could not compare companies."); }
    finally { setBusy(false); }
  }
  return <>
    <button type="button" className="primary" disabled={busy} onClick={compare}>
      {busy ? "Analyzing…" : "Analyze first "+rows.length+" with Gemini"}
    </button>
    <small> One request using public directory data.</small>
    <div className="report" role="status">{result}</div>
    {complete && <PrintReport title="Startup comparison" text={result} />}
  </>;
}
