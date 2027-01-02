import { useState, useRef, useEffect } from "react";

const versionKey = "tn7:revision";
function snapshot() {
  return Object.fromEntries(Object.keys(localStorage).filter(k => /^tn7:(saved|notes:-?\d+)$/.test(k))
    .map(k => [k, localStorage.getItem(k)!]));
}

export function Account() {
  const [privateMode,setPrivateMode]=useState(false);
  useEffect(()=>{
    fetch("/api/mode").then(r=>r.json()).then(data=>setPrivateMode(data.privateMode===true)).catch(()=>{});
  },[]);
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  async function sync(save:boolean) {
    setBusy(true);
    try {
      const records = snapshot();
      const version = Number(localStorage.getItem(versionKey));
      if (save && !Object.keys(records).length) return setStatus("Nothing to save on this device.");
      const response = await fetch("/api/workspace", save ? {
        method:"PUT", headers:{"Content-Type":"application/json"},body:JSON.stringify({version,records})
      } : {});
      if(response.status===409) return setStatus("Cloud copy is newer. Back up this browser before restoring.");
      if(response.status===401) return setStatus("Session expired. Reload to sign in.");
      if(!response.ok) throw Error();
      const data=await response.json();
      if(!save) {
        if(!data.version) return setStatus("No cloud copy yet.");
        if(!confirm("Replace local bookmarks, notes and outreach with cloud version "+data.version+"? Download a backup first if needed.")) return;
        const replace=(items: Record<string,string>)=>{
          Object.keys(snapshot()).forEach(k=>localStorage.removeItem(k));
          Object.entries(items).forEach(([k,v])=>localStorage.setItem(k,v));
        };
        try { replace(data.records); } catch { replace(records); throw Error(); }
      }
      localStorage.setItem(versionKey,String(data.version));
      if(save) setStatus("Saved cloud version "+data.version+".");
      else location.reload();
    } catch { setStatus("Sync failed. Check your connection and the D1 binding."); }
    finally { setBusy(false); }
  }
  return <div className="account">
    <button className="avatar" aria-label="Aman’s workspace" onClick={()=>dialog.current?.showModal()}>AM</button>
    <dialog ref={dialog} className="profile" aria-label="Your workspace">
      <header><h2>Your workspace</h2><button onClick={()=>dialog.current?.close()}>Close ×</button></header>
      <p>{privateMode ? "Save on this device, then restore on another." : "Your bookmarks, notes and outreach stay in this browser. Anyone using this browser profile can see them. Cloud sync is disabled."}</p>
      <div className="sync">
        {privateMode && <><button disabled={busy} className="primary" onClick={()=>sync(true)}>Save to cloud</button>
        <button disabled={busy} onClick={()=>sync(false)}>Restore from cloud</button></>}
        <button onClick={()=>{
          const a=document.createElement("a");
          a.href=URL.createObjectURL(new Blob([JSON.stringify(snapshot())],{type:"application/json"}));
          a.download="the-next-7-backup.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
        }}>Download backup</button>
      </div>
      <p role="status">{status}</p>
      {privateMode && <><form method="post" action="/api/logout"><button>Sign out</button></form>
      <small>Signing out keeps this browser’s local data. Use a trusted device.</small></>}
    </dialog>
  </div>;
}
