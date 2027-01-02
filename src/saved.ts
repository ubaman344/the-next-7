import type {Company} from "./yc";

export const defaults={query:"",batch:"",industry:"",hiring:false,sort:"Directory order"};
export function filterSaved(rows:Company[],f:typeof defaults){
  const term=f.query.toLowerCase().trim();
  const matches=rows.filter(r=>(!f.batch || r.period===f.batch) && (!f.industry || r.industry===f.industry)
    && (!f.hiring || r.hiring) && (!term || [r.name,r.domain,r.city,...(r.tags||[])].some(v=>v.toLowerCase().includes(term))));
  if(f.sort==="Name")matches.sort((a,b)=>a.name.localeCompare(b.name));
  if(f.sort==="Largest team")matches.sort((a,b)=>b.size-a.size);
  if(f.sort==="Smallest team")matches.sort((a,b)=>(a.size||Infinity)-(b.size||Infinity));
  return matches;
}

export function picksFor(bookmarks:Company[],ids:number[]){
  return [...new Set(ids)].flatMap(id=>{
    const item=bookmarks.find(r=>r.id===id);
    return item?[item]:[];
  }).slice(0,5);
}

export type Shortlist={name:string;ids:number[]};
export function putList(lists:Shortlist[],name:string,ids:number[],original=""){
  name=name.trim();
  if(!name || name.length>48)throw Error("Enter a name of 1–48 characters.");
  if(lists.some(l=>l.name!==original && l.name.toLowerCase()===name.toLowerCase()))
    throw Error("That name is already used.");
  if(!ids.length || ids.length>5 || new Set(ids).size!==ids.length || !ids.every(Number.isSafeInteger))
    throw Error("Choose one to five different startups.");
  return [...lists.filter(l=>l.name!==original),{name,ids:[...ids]}];
}
