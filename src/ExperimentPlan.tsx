import {useState} from "react";
import type {Company} from "./yc";
import {prefix} from "./records";
import {attachPlan,suggestion} from "./experiments";

export function ExperimentPlan({rows,focus,result}:{rows:Company[];focus:string;result:string}){
  const [index,setIndex]=useState(0);
  return <details className="experiment-plan">
    <summary>Plan a growth experiment</summary>
    <label>Company<select value={index} onChange={e=>setIndex(Number(e.target.value))}>
      {rows.map((r,i)=><option key={r.id} value={i}>{r.name} · {r.period}</option>)}
    </select></label>
    <Editor key={index} row={rows[index]} result={result} focus={focus}/>
  </details>;
}

function Editor({row,result,focus}:{row:Company;result:string;focus:string}){
  const initial=suggestion(result,row.name);
  const [test,setTest]=useState(initial.test);
  const [metric,setMetric]=useState(initial.metric);
  const [notice,setNotice]=useState("");
  function save(){
    try{
      const key=prefix+row.id;
      const current=JSON.parse(localStorage.getItem(key)||"{}");
      if((current.experiment||current.study) && !confirm("Replace the saved experiment and its measurements for "+row.name+"?"))return;
      const next=attachPlan({...current,id:row.id,name:row.name},focus,test,metric);
      localStorage.setItem(key,JSON.stringify(next));
      setNotice("Saved for "+row.name+". Open Outreach to review your experiment.");
    }catch{setNotice("Could not save. Check the text length and browser storage.");}
  }
  return <>
    <small>Review the suggestion before saving. Fill any gaps manually. Switching companies clears unsaved edits.</small>
    <label>Change to test against the current experience
      <textarea rows={3} maxLength={900} value={test} onChange={e=>{setTest(e.target.value);setNotice("");}}/>
    </label>
    <label>Success metric and time window
      <textarea rows={2} maxLength={500} value={metric} onChange={e=>{setMetric(e.target.value);setNotice("");}}/>
    </label>
    <button type="button" disabled={!test.trim()||!metric.trim()||!row.id} onClick={save}>Save experiment to Outreach</button>
    <p role="status">{notice}</p>
  </>;
}
