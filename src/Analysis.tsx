import { useState } from "react";
import type { Company } from "./yc";
import { prefix } from "./records";

export async function analyze(row: Company, task: string, evidence = "") {
  const res = await fetch("/api/analyze", {
    method:"POST", headers:{"Content-Type":"application/json"},
    body:JSON.stringify({company:row,task,evidence}),
  });
  if (res.status === 401) throw Error("Reload to sign in again.");
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.text) throw Error(data?.error || "Open the deployed Worker to use Gemini.");
  return data.text as string;
}

export function Analysis({ row }: { row: Company }) {
  const key = prefix + row.id;
  const [reports,setReports] = useState<Record<string,string>>(() => {
    try { return JSON.parse(localStorage.getItem(key) || "{}").reports || {}; }
    catch { return {}; }
  });
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [evidence,setEvidence] = useState("");
  const [task,setTask] = useState("brief");
  async function run() {
    setBusy(true); setError("");
    try {
      const result = await analyze(row,task,evidence);
      const updated = {...reports,[task]:result};
      setReports(updated);
      const current = JSON.parse(localStorage.getItem(key) || "{}");
      localStorage.setItem(key,JSON.stringify({...current,id:row.id,name:row.name,reports:updated}));
    } catch(e) { setError(e instanceof Error ? e.message : "Unable to complete this request."); }
    finally { setBusy(false); }
  }
  return <section className="analysis">
    <h3>AI research</h3>
    <small>Uses the supplied directory facts. Verify generated hypotheses before outreach.</small>
    <div className="research-tools">
      <select aria-label="Report type" value={task} disabled={busy} onChange={e=>{setTask(e.target.value);setEvidence("");setError("");}}>
        <option value="gtm">GTM opportunity analysis</option>
        <option value="founder">Founder brief</option>
        <option value="brief">Market brief</option>
      </select>
      {task==="gtm" && <div>
        <strong>Evidence check</strong>
        <p>{row.size ? "Team size reported" : "Team size unknown"} · {row.hiring ? "Hiring listed" : "Hiring unconfirmed"}</p>
        <p>Add any public launch notes, pricing or onboarding observations to improve the comparison.</p>
      </div>}
      <label className="evidence">{task==="founder" ? "Public founder bio and source" : "Public product details (optional)"}
        <textarea maxLength={4000} rows={3} disabled={busy} value={evidence} onChange={e=>setEvidence(e.target.value)} />
        <small>Only the directory facts and this box go to Gemini. Use public information only.</small>
      </label>
      <button className="primary" disabled={busy || (task==="founder" && !evidence.trim())} onClick={run}>
        {busy ? "Preparing…" : reports[task] ? "Regenerate with Gemini" : "Generate with Gemini"}
      </button>
    </div>
    {error && <p role="alert">{error}</p>}
    {reports[task] && <p className="report">{reports[task]}</p>}
  </section>;
}
