import {useState} from "react";
import {progress} from "./experiments";

const defaults={status:"Planned",baseline:"",target:"",actual:""};
type StudyRecord=typeof defaults & {focus:string;test:string;metric:string};
function load(key:string):StudyRecord|null{
  try{
    const value=JSON.parse(localStorage.getItem(key)||"{}").study;
    if(!value || ![value.focus,value.test,value.metric].every(v=>typeof v==="string"))return null;
    return {...defaults,...value};
  }catch{return null;}
}
export function Study({storageKey}:{storageKey:string}){
  const [record,setRecord]=useState(()=>load(storageKey));
  const [message,setMessage]=useState("");
  if(!record)return null;
  const current=record;
  function save(next:StudyRecord){
    try{
      const data=JSON.parse(localStorage.getItem(storageKey)||"{}");
      if(JSON.stringify({...defaults,...data.study})!==JSON.stringify(current)){
        setMessage("This experiment changed in another tab. Reload before editing.");return;
      }
      localStorage.setItem(storageKey,JSON.stringify({...data,study:next}));
      setRecord(next);setMessage("Saved locally.");
    }catch{setMessage("Unable to save. Check browser storage.");}
  }
  return <details className="study">
    <summary>Experiment · {record.focus} · {record.status}</summary>
    <p>{record.test}</p>
    <p><strong>Measure</strong> {record.metric}</p>
    <small>Enter the same unit and time window throughout. For percentages, enter 25 for 25%. Changes are in percentage points for rates.</small>
    <div>
      <label>Status<select value={record.status} onChange={e=>save({...record,status:e.target.value})}>
        {["Planned","Running","Paused","Completed"].map(s=><option key={s}>{s}</option>)}
      </select></label>
      {(["baseline","target","actual"] as const).map((field,i)=><label key={field}>{["Baseline","Target","Observed"][i]}
        <input type="number" step="any" value={record[field]} onChange={e=>save({...record,[field]:e.target.value})}/>
      </label>)}
    </div>
    <output>{progress(record.baseline,record.target,record.actual)}</output>
    <p role="status">{message}</p>
  </details>;
}
