import { useEffect, useState } from "react";
import { decodeCompanies, feedPath, type Company } from "./yc";

const base = "https://yc-oss.github.io/api/";
const cache = new Map<string, { time: number; result: Promise<Company[]> }>();

async function get(path: string) {
  const response = await fetch(base + path + ".json", {
    signal: AbortSignal.timeout(20000), referrerPolicy: "no-referrer",
  });
  if (!response.ok) throw Error("Feed unavailable");
  return response.json();
}

function load(period: string) {
  const path = feedPath(period);
  const hit = cache.get(path);
  if (hit && Date.now() - hit.time < 600000) return hit.result;
  const result = get(path).then(data => decodeCompanies(data, path.startsWith("batches/") ? period : ""))
    .catch(error => { cache.delete(path); throw error; });
  if (cache.size >= 8) cache.delete(cache.keys().next().value!);
  cache.set(path, { time: Date.now(), result });
  return result;
}

export const portfolios=[
  ["antler","Antler","https://www.antler.co/portfolio"],
  ["a16z","Andreessen Horowitz (a16z)","https://a16z.com/portfolio/"],
  ["techstars","Techstars","https://www.techstars.com/portfolio"]
];
const extra=new Map<string,Promise<Company[]>>();
function portfolio(key:string){
  const existing=extra.get(key);
  if(existing)return existing;
  const result=fetch("/api/portfolio/"+key,{signal:AbortSignal.timeout(22000)}).then(async r=>{
    if(!r.ok)throw Error();
    const data=await r.json();
    if(!Array.isArray(data)||!data.length)throw Error();
    return data as Company[];
  }).catch(e=>{extra.delete(key);throw e;});
  extra.set(key,result);
  setTimeout(()=>{if(extra.get(key)===result)extra.delete(key);},600000);
  return result;
}

export function useDirectory(period:string,enabled=true,investor="Y Combinator"){
  const [attempt,setAttempt]=useState(0);
  const [data,setData]=useState<{key:string;rows:Company[];time:string;errors:string[];loading:boolean}>();
  const key=JSON.stringify([period,attempt,investor]);
  const all=investor==="all investors";
  useEffect(()=>{
    if(!enabled)return;
    let active=true;
    const sources:[string,Promise<Company[]>][]=[];
    if(all||investor==="Y Combinator")sources.push(["YC OSS",load(period)]);
    for(const [id,label] of portfolios)if(all||investor===label)sources.push([label,portfolio(id)]);
    const results:Company[][]=sources.map(()=>[]);
    const errors:string[]=[];
    let pending=sources.length;
    sources.forEach(([name,promise],i)=>{
      promise.then(rows=>{results[i]=rows.filter(row=>row.period.endsWith(period));},()=>{errors.push(name);})
        .finally(()=>{
          pending--;
          if(active)setData({key,rows:results.flat(),time:new Date().toLocaleTimeString(),errors:[...errors],loading:pending>0});
        });
    });
    return ()=>{active=false;};
  },[key,enabled,period,investor,all]);
  const current=enabled && data?.key===key?data:undefined;
  const rows=current?.rows??[];
  return {rows,time:current?.time,errors:current?.errors??[],loading:enabled && (!current||current.loading),
    failed:!!current && !current.loading && current.errors.length>0 && !rows.length,
    retry:()=>{extra.clear();cache.delete(feedPath(period));setAttempt(v=>v+1);}};
}
export function useBatches(enabled: boolean) {
  const [batches, setBatches] = useState<string[]>([]);
  useEffect(() => {
    if (!enabled) return;
    get("meta").then(data => {
      const names = Object.keys(data.batches).filter(key => /^(winter|spring|summer|fall)-\d{4}$/.test(key))
        .map(key => key[0].toUpperCase() + key.slice(1).replace("-", " "));
      setBatches(names);
    }).catch(() => setBatches([]));
  }, [enabled]);
  return batches;
}
