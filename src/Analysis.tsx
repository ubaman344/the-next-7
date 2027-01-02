import { channels, emailParts } from "./channels";
import { ResearchPack } from "./ResearchPack";
import { profile } from "./yc";
import { PeerList } from "./PeerList";
import { Signals } from "./Signals";
import { Founders } from "./Founders";
import { PrintReport } from "./PrintReport";
import { useState } from "react";
import type { Company } from "./yc";
import { readNotes, prefix } from "./records";

export async function analyze(row: Company, task: string, evidence = "", selection?: Company[]) {
  const res = await fetch("/api/analyze", {
    method:"POST", headers:{"Content-Type":"application/json"},
    body:JSON.stringify({company:row,task,evidence,selection}),
  });
  if (res.status === 401) throw Error("Reload to sign in again.");
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.text) throw Error(data?.error || "Open the deployed Worker to use Gemini.");
  return data.text as string;
}

function CopyDraft({text,label="draft"}:{text:string;label?:string}) {
  const [message,setMessage]=useState("");
  return <>
    <button type="button" disabled={!text.trim()} onClick={async()=>{
      try {await navigator.clipboard.writeText(text);setMessage("Copied to clipboard.");}
      catch {setMessage("Select the draft above and copy it manually.");}
    }}>Copy {label}</button>
    <small role="status">{message}</small>
  </>;
}

export function Analysis({ row,initialTask="brief" }: { row: Company;initialTask?:string }) {
  const key = prefix + row.id;
  const [reports,setReports] = useState<Record<string,string>>(() => {
    try { return JSON.parse(localStorage.getItem(key) || "{}").reports || {}; }
    catch { return {}; }
  });
  const [history,setHistory] = useState<Record<string,{date:string; context:string; references?:string[]}>>(()=>{
    try { return JSON.parse(localStorage.getItem(key)||"{}").reportInputs || {}; }
    catch { return {}; }
  });
  type Revision={text:string;date:string};
  const [versions,setVersions]=useState<Revision[]>(()=>{
    try{return JSON.parse(localStorage.getItem(key)||"{}").proposalVersions||[];}
    catch{return [];}
  });
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [evidence,setEvidence] = useState("");
  const [task,setTask] = useState(initialTask);
  const [drafts,setDrafts]=useState<Record<string,string>>({});
  function choose(next:string){
    if(busy || next===task)return;
    setDrafts({...drafts,[task]:evidence});
    setTask(next);setEvidence(drafts[next]||"");setError("");
  }
  const actions=[
    [row.source && !row.domain?"founder":"team","Research founders"],
    ["competitors","Potential competitors"],["gtm","GTM opportunity analysis"],["proposal","Personalized proposal"]
  ];
  const [selected,setSelected]=useState<Company[]>([]);
  const [recipient,setRecipient]=useState("");
  const [experiment,setExperiment]=useState("");
  const [plan,setPlan]=useState({"Target buyer":"","Activation goal":"","My skills and channels":"","Time and budget":""});
  const constraints=Object.entries(plan).filter(([,v])=>v.trim()).map(([k,v])=>k+": "+v).join("\n");
  const [sender,setSender]=useState("Aman");
  const [proof,setProof]=useState("");
  const payload=task==="gtm" ? [constraints,evidence].filter(Boolean).join("\n") : task==="proposal" ?
    [evidence,"Sender: "+(sender.trim()||"Unsigned"),proof.trim() && "Sender experience: "+proof,constraints,recipient && "Reviewed recipient evidence:\n"+recipient,experiment.trim() && "Proposed experiment (hypothesis only): "+experiment].filter(Boolean).join("\n") : evidence;
  const pair=task==="messages" && channels(reports.messages||"");
  const mail=pair && emailParts(pair.email);
  async function run() {
    if (reports[task] && !confirm("Replace the current report, including any edits?")) return;
    setBusy(true); setError("");
    try {
      const input = task==="team" ? (row.source?row.site||"":profile(row)) : task==="site" ? "" : payload;
      const alternatives = task==="competitors" ? selected : undefined;
      const result = await analyze(row,task==="team" && row.source?"homepageTeam":task,input,alternatives);
      const summary = alternatives?.map(p=>p.name+" · "+p.domain).join("\n");
      const inputs = {...history,[task]:{date:new Date().toISOString(),references:alternatives?.map(p=>p.name+" · "+profile(p)),context:[summary,input].filter(Boolean).join("\n")}};
      setHistory(inputs);
      const updated = {...reports,[task]:result};
      setReports(updated);
      const current = JSON.parse(localStorage.getItem(key) || "{}");
      const archive=task==="proposal" && reports.proposal ?
        [{text:reports.proposal,date:new Date().toISOString()},...versions].slice(0,5) : versions;
      setVersions(archive);
      localStorage.setItem(key,JSON.stringify({...current,id:row.id,name:row.name,reports:updated,reportInputs:inputs,proposalVersions:archive}));
    } catch(e) { setError(e instanceof Error ? e.message : "Unable to complete this request."); }
    finally { setBusy(false); }
  }
  return <section className="analysis">
    <h3>AI research</h3>
    <div className="report-actions" role="group" aria-label="Choose research">
      {actions.map(([value,label])=><button key={value} type="button" disabled={busy}
        aria-pressed={task===value} onClick={()=>choose(value)}>{label}</button>)}
    </div>
    <small>Uses the supplied directory facts. Verify generated hypotheses before outreach.</small>
    <div className="research-tools">
      <label className="report-picker">Report type <select aria-label="Report type" value={task} disabled={busy} onChange={e=>choose(e.target.value)}>
        <option value="messages">Email and LinkedIn drafts</option><option value="competitors">Competitor comparison</option><option value="proposal">Personalized proposal</option>
        <option value="gtm">GTM opportunity analysis</option>
        {(!row.source||row.domain) && <option value="team">Founder lookup · {row.source?"Website":"YC"}</option>}<option value="founder">Founder brief</option>
        {row.domain && <option value="site">Website conversion audit</option>}
        <option value="brief">Market brief</option>
      </select></label>
      {task==="competitors" && <div className="proposal-fields">
        <strong>{selected.length ? "Comparing with "+selected.map(p=>p.name).join(", ") : "Select one to three companies to enable comparison."}</strong>
        <PeerList row={row} selected={selected} onChange={items=>{if(!busy)setSelected(items);}}/>
      </div>}
      {task==="proposal" && <div className="proposal-fields">
        <label className="evidence">Your name
          <input maxLength={80} disabled={busy} value={sender} onChange={e=>setSender(e.target.value)}/>
        </label>
        <label className="evidence">Relevant work you can substantiate (optional)
          <textarea rows={2} maxLength={400} disabled={busy} value={proof} onChange={e=>setProof(e.target.value)}/>
        </label>
      </div>}
      {(task==="gtm" || task==="proposal") && <div className="proposal-fields">
        <strong>Growth experiment preferences</strong>
        {Object.entries(plan).map(([label,value])=><label key={label} className="evidence">{label}
          <textarea placeholder={label==="Target buyer"?"Early-stage SaaS founders and small product teams":label==="Activation goal"?"Increase first successful product actions":undefined} rows={2} maxLength={500} disabled={busy} value={value}
            onChange={e=>setPlan({...plan,[label]:e.target.value})}/>
        </label>)}
        <small>Optional. These preferences go to Gemini with this report.</small>
        <p>{row.size ? "Team size reported" : "Team size unknown"} · {row.hiring ? "Hiring listed" : "Hiring unconfirmed"}</p>
        <p>Add any public launch notes, pricing or onboarding observations to improve the comparison.</p>
      </div>}
      {task==="messages" && <p>Review the proposal text below before sending it to Gemini. No messages are sent to founders.</p>}
      {task==="proposal" && <button type="button" disabled={busy} onClick={()=>{
        try{
          const notes=readNotes(key);
          if(!notes.observation.trim())return setError("Add a verified observation in Research notes below first.");
          if((evidence || experiment || plan["Target buyer"]) && !confirm("Replace observation, buyer and experiment with your saved research notes?"))return;
          setEvidence(notes.observation);setExperiment(notes.experiment);
          setPlan({...plan,"Target buyer":notes.audience});setError("");
        }catch{setError("Could not read local notes.");}
      }}>Load observation, buyer and experiment from notes</button>}
      {task==="proposal" && recipient && <div>
        <strong>Recipient evidence shared with Gemini</strong>
        <p className="report">{recipient}</p>
        <button type="button" disabled={busy} onClick={()=>setRecipient("")}>Remove recipient</button>
      </div>}
      {task==="proposal" && <p>Include a public observation, target audience and proposed experiment. Review the draft before sharing.</p>}
      {task==="proposal" && <label className="evidence">Proposed experiment (optional, shared with Gemini)
        <textarea rows={3} maxLength={1600} value={experiment} disabled={busy} onChange={e=>setExperiment(e.target.value)}/>
      </label>}
      {task==="team" ? <p>Ask Gemini to read the <a href={row.source?row.site:profile(row)} target="_blank" rel="noreferrer">{row.source?"company homepage":"YC company profile"} ↗</a>. Uses one request and URL context. Check names and roles against the original before using them. If unavailable, use Founder brief with public excerpts.</p> : task==="site" ? <p>Ask Gemini to read the public homepage of <strong>{row.domain}</strong>. Uses URL context and may consume additional input tokens.</p> :
      <label className="evidence">{task==="messages" ? "Reviewed proposal" : task==="founder" ? "Public founder bio and source" : task==="proposal" ? "Public observation about this company (required)" : "Public product details (optional)"}
        <textarea placeholder={task==="proposal"?"Example: The homepage offers a free trial for small teams.":undefined} maxLength={4000} rows={3} disabled={busy} value={evidence} onChange={e=>setEvidence(e.target.value)} />
        <small>Gemini receives directory facts, this text and any active report preferences. Use public information only.</small>
      </label>}
      {task==="proposal" && <details className="proposal-fields">
        <summary>Review proposal inputs · {payload.length}/4000</summary>
        <p className="report">{payload}</p>
        <small>Company directory facts are also included.</small>
      </details>}
      {payload.length>4000 && <p role="alert">Shorten inputs by {payload.length-4000} characters.</p>}
      <button className="primary" disabled={busy || payload.length>4000 || (task==="competitors" && !selected.length) || ((task==="messages" || task==="founder" || task==="proposal") && !evidence.trim())} onClick={run}>
        {busy ? "Preparing…" : reports[task] ? "Regenerate with Gemini" : ({team:"Research founders with Gemini",competitors:"Generate competitor report",gtm:"Generate GTM analysis",proposal:"Generate personalized proposal"}[task]||"Generate with Gemini")}
      </button>
    </div>
    {error && <p role="alert">{error}</p>}
    {history[task] && <details><summary>Inputs · {new Date(history[task].date).toLocaleString()}</summary>
      <p className="report">{history[task].context || (task==="site" ? row.domain : "Directory facts only")}</p>
    </details>}
    {reports[task] !== undefined && (task==="proposal" || task==="messages" ?
      <label className="evidence">{task==="proposal"?"Edit proposal":"Edit outreach drafts"}
        <textarea disabled={busy} rows={14} value={reports[task]} onChange={e=>{
          const next = {...reports,[task]:e.target.value};
          setReports(next);
          try {
            const current=JSON.parse(localStorage.getItem(key)||"{}");
            localStorage.setItem(key,JSON.stringify({...current,reports:next}));
          } catch { setError("Could not save edits. Copy the text before closing."); }
        }} />
      </label> : <p className="report">{reports[task]}</p>)}
    {reports[task] && ["gtm","competitors","site"].includes(task) && <details>
      <summary>Turn an opportunity into a proposal</summary>
      <label className="evidence">Paste or describe one experiment from the report. Review before continuing.
        <textarea rows={4} maxLength={1600} value={experiment} onChange={e=>setExperiment(e.target.value)}/>
      </label>
      <button type="button" disabled={busy || !experiment.trim()} onClick={()=>{
        setTask("proposal");setEvidence("");setError("");
      }}>Continue to proposal</button>
      <small> Add a separate public observation before generating.</small>
    </details>}
    {pair && <section className="draft-actions" key={reports.messages}>
      {mail && <><CopyDraft label="subject" text={mail.subject}/><CopyDraft label="body" text={mail.body}/></>}
      <CopyDraft label="email" text={pair.email}/>
      <CopyDraft label="LinkedIn note" text={pair.linkedin}/>
      <small>{Array.from(pair.linkedin).length}/200 characters · {Array.from(pair.linkedin).length>200?"Shorten the note to meet your target.":"Within the writing target."}</small>
    </section>}
    {task==="messages" && reports.messages && !pair && <p>For separate copies, put EMAIL: and LINKEDIN: on their own lines before each draft.</p>}
    {(task==="proposal" || task==="messages") && reports[task] && <CopyDraft key={task+reports[task]} text={reports[task]}/>}
    {reports[task] && <PrintReport title={row.name + " · " + ({messages:"Outreach drafts",team:"Founder lookup",competitors:"Competitor comparison",site:"Website conversion audit",brief:"Market brief",gtm:"GTM analysis",proposal:"30-day proposal",founder:"Founder brief"}[task] || "Research")} text={reports[task]} />}
    {task==="proposal" && reports.proposal && <button type="button" disabled={busy} onClick={()=>{
      setEvidence(reports.proposal);setTask("messages");setError("");
    }}>Prepare email and LinkedIn drafts</button>}
    {task==="proposal" && versions.length>0 && <details>
      <summary>Previous proposals · {versions.length} of 5 kept on this device</summary>
      {versions.map(v=><details key={v.date}>
        <summary>{new Date(v.date).toLocaleString()} · {v.text.slice(0,45)}</summary>
        <p className="report">{v.text}</p>
        <PrintReport title={row.name+" · Previous proposal"} text={v.text}/>
      </details>)}
    </details>}
    <h3>Evidence and sources</h3>
    <Signals row={row} apply={text=>{
      if(busy || (evidence && !confirm("Replace the current input with these public observations?")))return;
      if(text.length>4000)return setError("Select fewer observations to stay within 4,000 characters.");
      setTask("gtm");setEvidence(text);setError("");
    }}/>
    <Founders recipient={recipient} report={task==="team" ? reports.team : ""} row={row} target={text=>{
      if(!text){setRecipient("");setError("Founder details changed. Choose the updated recipient before generating a personalized proposal.");return;}
      if(busy || (recipient && !confirm("Replace the current recipient?")))return;
      if(task!=="proposal" && evidence && !confirm("Clear current input and open the proposal form?"))return;
      if(task!=="proposal")setEvidence("");
      setTask("proposal");setRecipient(text);setError("");
    }} useEvidence={text=>{
      if(busy || (evidence && !confirm("Replace the current input with founder evidence?")))return;
      if(text.length>4000)return setError("Shorten founder excerpts to 4,000 characters total.");
      setTask("founder");setEvidence(text);setError("");
    }}/>
    <ResearchPack row={row} reports={reports} history={history}/></section>;
}
