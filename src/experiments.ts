export function suggestion(text:string,name:string){
  const sections=text.replaceAll("**","").split(/^\s*\d+[.)][ \t]+/m).slice(1);
  const matches=sections.filter(s=>s.split("\n")[0].trim().toLowerCase()===name.trim().toLowerCase());
  const lines=matches.length===1?matches[0].split("\n"):[];
  function read(label:string){
    const values=lines.map(v=>v.trim()).filter(v=>v.toLowerCase().startsWith(label+":"));
    return values.length===1?values[0].slice(label.length+1).trim():"";
  }
  return {test:read("test"),metric:read("metric")};
}

export function attachPlan(record:Record<string,unknown>,focus:string,test:string,metric:string){
  const change=test.trim(), measure=metric.trim();
  if(!change || !measure || change.length>900 || measure.length>500)throw Error("Check both fields and their lengths.");
  return {...record,experiment:change+"\nMetric: "+measure,study:{focus,test:change,metric:measure}};
}

export function progress(baseline:string,target:string,actual:string){
  const present=(s:string)=>s.trim()!=="" && Number.isFinite(Number(s));
  if(!present(baseline)||!present(target))return "Enter a baseline and target.";
  const start=Number(baseline),goal=Number(target);
  if(start===goal)return "Choose a target different from the baseline.";
  if(!present(actual))return "Awaiting measurement";
  const observed=Number(actual);
  const met=goal>start?observed>=goal:observed<=goal;
  const delta=observed-start;
  const change=delta.toLocaleString("en-US",{maximumSignificantDigits:8,signDisplay:"exceptZero"});
  return (met?"Target reached":"Target not reached")+" · Change from baseline "+change+" units";
}
