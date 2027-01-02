import { useState, useEffect } from "react";
import { readViews, putView, removeView, viewKey, type Views, type Filters } from "./views";
import { Study } from "./Study";
import { Notebook } from "./Notebook";
import { selectedLeads, scheduleSelected, matchesLead, leadCsv, outcomes, contactChannels, recordContact, type Contact, inWindow, changedRecord, localDay, workload, dueNow, pipeline, stages } from "./records";

export function Outreach() {
  const [views,setViews]=useState(readViews);
  const initial=views.items.find(v=>v.name===views.preferred)?.filters;
  const [viewError,setViewError]=useState("");
  const [windowName,setWindowName]=useState(initial?.windowName ?? "");
  const [sort,setSort]=useState(initial?.sort ?? "Due date");
  const [,refresh]=useState("");
  useEffect(()=>{
    const tick=()=>refresh(localDay(new Date()));
    const id=setInterval(tick,30000);
    window.addEventListener("focus",tick);
    return ()=>{clearInterval(id);window.removeEventListener("focus",tick);};
  },[]);
  const now = new Date();
  const today = localDay(now);
  const [outcome,setOutcome]=useState(initial?.outcome ?? "");
  const [missing,setMissing]=useState(initial?.missing ?? false);
  const [channel,setChannel]=useState(initial?.channel ?? "");
  const [stage,setStage]=useState(initial?.stage ?? "");
  const [query, setQuery] = useState(initial?.query ?? "");
  const [keys,setKeys]=useState<string[]>([]);
  const [date,setDate]=useState("");
  const [notice,setNotice]=useState("");
  useEffect(()=>{setKeys([]);setNotice("");},[query,stage,windowName,channel,missing,outcome]);
  const [error, setError] = useState(false);
  const [entries, setEntries] = useState(() => {
    try { return pipeline(localStorage); } catch { return null; }
  });
  function change(key: string, patch: {stage?: string; due?: string; contact?:Contact}) {
    try {
      const data = JSON.parse(localStorage.getItem(key) ?? "null");
      if (!data) throw Error("Missing record");
      localStorage.setItem(key, JSON.stringify(patch.contact ? recordContact(data,patch.contact,new Date()) : changedRecord(data,patch,new Date().toISOString())));
      setEntries(pipeline(localStorage));
      setError(false);return true;
    } catch { setError(true);return false; }
  }
  if (!entries) return <p>Browser storage unavailable.</p>;
  const filters={windowName,sort,outcome,missing,channel,stage,query};
  function applyView(f:Filters){
    setWindowName(f.windowName);setSort(f.sort);setOutcome(f.outcome);setMissing(f.missing);
    setChannel(f.channel);setStage(f.stage);setQuery(f.query);
  }
  function persist(next:Views){
    try{localStorage.setItem(viewKey,JSON.stringify(next));setViews(next);setViewError("");}
    catch{setViewError("Unable to save views in this browser.");}
  }
  function nameView(original="",values=filters){
    const name=prompt(original?"Rename view":"Save filters and search on this device as",original);
    if(name===null)return;
    try{persist(putView(views,name,values,original));}catch(e){setViewError((e as Error).message);}
  }
  const counts=workload(entries,today);
  const visible = entries.filter(row => inWindow(row,windowName,today,localDay(now,7)) && (!channel || (row.lastContact?.channel || "Unlogged")===channel) && (!stage || row.stage===stage) && matchesLead(row,query,outcome,missing));
  if(sort==="Company")visible.sort((a,b)=>a.name.localeCompare(b.name));
  if(sort==="Stage")visible.sort((a,b)=>stages.indexOf(a.stage)-stages.indexOf(b.stage));
  if(sort==="Latest contact")visible.sort((a,b)=>(b.lastContact?.date||"").localeCompare(a.lastContact?.date||""));
  const selected=selectedLeads(visible,keys);
  const eligible=selected.filter(r=>r.stage!=="Closed" && r.due!==date);
  function schedule(){
    if(!confirm("Set follow-up to "+date+" for "+eligible.length+" open companies? This replaces "+eligible.filter(r=>r.due).length+" existing dates."))return;
    try{
      const count=scheduleSelected(localStorage,eligible,date,new Date());
      setEntries(pipeline(localStorage));setKeys([]);setDate("");
      setNotice("Updated "+count+" of "+eligible.length+" follow-ups."+(count<eligible.length?" Review skipped records for changes or storage errors.":""));
    }catch{setNotice("Check the date and browser storage.");}
  }
  function download(rows:typeof visible){
    const href=URL.createObjectURL(new Blob(["\uFEFF",leadCsv(rows)],{type:"text/csv;charset=utf-8"}));
    const a=document.createElement("a");
    a.href=href;a.download="the-next-7-outreach-"+today+".csv";a.click();
    setTimeout(()=>URL.revokeObjectURL(href),1000);
  }
  const toggle=(label:string)=>setWindowName(windowName===label?"":label);
  return <section className="pipeline">
    <h2>Outreach</h2>
    <p>Companies appear here when you add profile notes or edit a draft. Stored in this browser only.</p>
    <div className="workload">
      {Object.entries({"Open":counts.open,"Overdue":counts.late,"Due today":counts.today,"Unscheduled":counts.unscheduled}).map(([label,count])=>
        <button key={label} aria-pressed={windowName===label} onClick={()=>toggle(label)}><strong>{count}</strong> {label}</button>)}
    </div>
    <details className="saved-views">
      <summary>Saved views ({views.items.length})</summary>
      <button onClick={()=>nameView()}>Save current filters</button>
      {viewError && <p role="alert">{viewError}</p>}
      {views.items.map(v=><div key={v.name}>
        <button className="primary" onClick={()=>applyView(v.filters)}>{v.name}</button>
        <button onClick={()=>nameView(v.name,v.filters)}>Rename</button>
        <button onClick={()=>persist({...views,preferred:views.preferred===v.name?"":v.name})}>{views.preferred===v.name?"Remove default":"Make default"}</button>
        <button onClick={()=>{if(confirm("Remove saved view "+v.name+"?"))persist(removeView(views,v.name));}}>Delete view</button>
      </div>)}
    </details>
    <div className="lead-tools"><input type="search" placeholder="Search companies, people or actions" aria-label="Search companies, people or actions" value={query} onChange={e => setQuery(e.target.value)} />
    <select aria-label="Filter by outreach stage" value={stage} onChange={e=>setStage(e.target.value)}>
      <option value="">All stages</option>
      {stages.map(s=><option key={s}>{s}</option>)}
    </select>
    <select aria-label="Last contact channel" value={channel} onChange={e=>setChannel(e.target.value)}>
      <option value="">All channels</option>
      {[...contactChannels,"Unlogged"].map(c=><option key={c}>{c}</option>)}
    </select>
    <select aria-label="Latest outcome" value={outcome} onChange={e=>setOutcome(e.target.value)}>
      <option value="">All outcomes</option>
      {outcomes.map(c=><option key={c}>{c}</option>)}
    </select>
    <button aria-pressed={missing} title="Open companies with a logged contact and no next action" onClick={()=>setMissing(!missing)}>Missing next action</button>
    <select aria-label="Sort leads" value={sort} onChange={e=>setSort(e.target.value)}>
      {["Due date","Company","Stage","Latest contact"].map(s=><option key={s}>{s}</option>)}
    </select>
    <button aria-pressed={windowName==="Next 7 days"} onClick={()=>toggle("Next 7 days")}>Next 7 days</button>
    <button aria-pressed={windowName==="Due by today"} onClick={()=>toggle("Due by today")}>
      Due by today ({entries.filter(row => dueNow(row,today)).length})
    </button>
    {(missing || outcome || channel || stage || query || windowName || sort!=="Due date") && <button onClick={()=>{setMissing(false);setOutcome("");setChannel("");setStage("");setQuery("");setWindowName("");setSort("Due date");}}>Clear filters</button>}
      <button disabled={!visible.length} onClick={()=>download(visible)} title="Includes names and next actions. Excludes notes and drafts.">Export visible CSV ({visible.length})</button>
    </div><p role="status">Showing {visible.length} of {entries.length}</p>
    {!!visible.length && <div className="lead-selection">
      <button onClick={()=>setKeys(visible.map(r=>r.key))}>Select all visible</button>
      <strong>{selected.length} selected</strong>
      {!!selected.length && <>
        <button onClick={()=>setKeys([])}>Clear selection</button>
        <button onClick={()=>download(selected)}>Export selected CSV</button>
        <label>Follow up <input type="date" min={today} value={date} onChange={e=>setDate(e.target.value)}/></label>
        <button disabled={!date || date<today || !eligible.length} onClick={schedule}>Schedule open leads ({eligible.length})</button>
      </>}
    </div>}
    {notice && <p role="status">{notice}</p>}
    {error && <p role="alert">Could not save your change.</p>}
    {!visible.length && <p>{entries.length ? "No matches." : "Open a company in Discover to begin."}</p>}
    {visible.map(row => <article key={row.key} className={keys.includes(row.key)?"lead-picked":""}>
      <input type="checkbox" aria-label={"Select "+row.name} checked={keys.includes(row.key)}
        onChange={e=>setKeys(e.target.checked?[...keys,row.key]:keys.filter(k=>k!==row.key))}/>
      <div className="lead-name"><h3>{row.name}</h3><small>{row.founders.join(" · ")}</small>
        {row.lastContact && <p>Last contact · {row.lastContact.channel} · {row.lastContact.date}</p>}
        {row.lastContact && <div className="contact-summary">
          <strong>{[row.lastContact.person,row.lastContact.outcome].filter(Boolean).join(" · ")}</strong>
          {row.lastContact.next && <p>Next · {row.lastContact.next}</p>}
        </div>}</div>
      <select aria-label={"Stage for " + row.name} value={row.stage} onChange={e => change(row.key,{stage:e.target.value})}>
        {stages.map(stage => <option key={stage}>{stage}</option>)}
      </select>
      <label>Follow up <input type="date" value={row.due}
        onChange={e => change(row.key,{due:e.target.value})} /></label>
      {row.due && <button onClick={()=>change(row.key,{due:""})}>Clear date</button>}
      {row.stage!=="Closed" && <div className="quick-days">
        {[1,3,7].map(n=><button key={n} title={localDay(now,n)} aria-label={"Follow up with "+row.name+" in "+n+" days"}
          onClick={()=>change(row.key,{due:localDay(new Date(),n)})}>{n===1?"Tomorrow":"In "+n+" days"}</button>)}
      </div>}
      {dueNow(row,today) && <strong>{row.due < today ? "Overdue" : "Due today"}</strong>}
      <details><summary>Log contact</summary>
        <form className="contact-log" onSubmit={e=>{
          e.preventDefault();
          const form=e.currentTarget;
          const fields=new FormData(form);
          const reminder=String(fields.get("reminder")||"");
          if(reminder && row.lastContact && String(fields.get("date"))<row.lastContact.date){
            alert("Leave the follow-up date blank when logging an older interaction.");return;
          }
          if(reminder && row.due && reminder!==row.due && !confirm("Replace the existing follow-up on "+row.due+"?"))return;
          if(change(row.key,{contact:{person:String(fields.get("person")),outcome:String(fields.get("outcome")),next:String(fields.get("next")),reminder,channel:String(fields.get("channel")),date:String(fields.get("date")),note:String(fields.get("note"))}})){
            form.reset();form.closest("details")?.removeAttribute("open");
          }
        }}>
          <p>Record an interaction that already happened. Stage stays unchanged. Leave the reminder blank to keep the current date.</p>
          <label>Channel<select name="channel">{contactChannels.map(c=><option key={c}>{c}</option>)}</select></label>
          <label>Contact date<input name="date" type="date" required max={today} defaultValue={today}/></label>
          <label>Person contacted<input name="person" maxLength={120} list={"people-"+row.id} placeholder="Choose a founder or type a name"/></label>
          <datalist id={"people-"+row.id}>{row.founders.map(name=><option key={name} value={name}/>)}</datalist>
          <label>Outcome<select name="outcome"><option value="">No outcome recorded</option>{outcomes.map(item=><option key={item}>{item}</option>)}</select></label>
          <label>Next action<input name="next" maxLength={240} placeholder="Send the experiment outline"/></label>
          {row.stage!=="Closed" && <label>Set follow-up date (optional)<input type="date" name="reminder" min={today}/></label>}
          <label>Conversation notes (optional)<textarea name="note" rows={2} maxLength={500}/></label>
          <button className="primary" type="submit">Save contact</button>
        </form>
      </details>
      {!!row.events.length && <details><summary>Activity ({row.events.length})</summary>
        {row.events.map((event,i)=><p key={i}>{new Date(event.at).toLocaleString()} · {event.action}</p>)}
      </details>}
      <Study storageKey={row.key}/>
      <details><summary>Notes and drafts</summary><Notebook row={row} onSaved={()=>setEntries(pipeline(localStorage))} /></details>
    </article>)}
  </section>;
}
