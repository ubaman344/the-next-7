import type {Company} from "./yc";

export async function loadPortfolio(key:string,send:typeof fetch=fetch):Promise<Company[]>{
  try{
    const res=await send("/api/portfolio/"+key,{signal:AbortSignal.timeout(6500)});
    if(!res.ok)throw Error();
    const rows=await res.json();
    if(!Array.isArray(rows)||!rows.length)throw Error();
    const snapshot=res.headers.get("X-Portfolio-Date");
    return snapshot?rows.map(r=>({...r,snapshot})):rows;
  }catch{
    const res=await send("/portfolios/"+key+".json",{signal:AbortSignal.timeout(12000)});
    if(!res.ok)throw Error("Snapshot unavailable");
    const {rows,asOf}=await res.json();
    if(!Array.isArray(rows)||!rows.length||!asOf)throw Error("Invalid snapshot");
    return rows.map(r=>({...r,snapshot:asOf}));
  }
}
