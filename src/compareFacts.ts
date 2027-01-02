import type { Company } from "./yc";

export function compareFacts(rows:Company[]){
  const tags=new Map<string,number>();
  const companies=rows.map(r=>{
    for(const t of new Set((r.tags||[]).map(t=>t.trim().toLowerCase()).filter(Boolean)))
      tags.set(t,(tags.get(t)||0)+1);
    const missing=[!r.size && "Team size",!r.site && "Website",!r.stage && "Stage",!r.city && "Location"].filter(Boolean);
    return [r.name,r.period,r.industry,r.city||"Unknown",r.stage||"Unknown",r.size?String(r.size):"Unknown",
      r.hiring?"Listed":"Unconfirmed",missing.join(", ")||"None in checklist"];
  });
  const shared=[...tags].filter(([,n])=>n>1).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))
    .map(([tag,n])=>tag+" ("+n+")").join(", ")||"No shared tags listed";
  const hiring=rows.filter(r=>r.hiring).length;
  return {companies,shared,hiring};
}
