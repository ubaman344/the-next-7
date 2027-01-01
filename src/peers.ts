import type { Company } from "./yc";

export function peers(row: Company, rows: Company[]) {
  const tags = new Set(row.tags?.filter(t=>!/^(ai|artificial intelligence|b2b|b2c|saas|unspecified)$/i.test(t)));
  return rows.flatMap(other=>{
    if(other.id===row.id || other.status==="Inactive" || (row.domain && row.domain===other.domain)) return [];
    const shared = [...new Set(other.tags?.filter(t=>tags.has(t)))];
    const category = row.category && row.category!=="Unspecified" && row.category!==row.industry && row.category===other.category;
    if(!shared.length && !category)return [];
    return [{other, reasons: [...new Set(category ? [row.category!,...shared] : shared)],
      score:shared.length*2+(category?3:0)+Number(row.industry===other.industry)}];
  }).sort((a,b)=>b.score-a.score || a.other.name.localeCompare(b.other.name)).slice(0,8);
}
