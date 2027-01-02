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
