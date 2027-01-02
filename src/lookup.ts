import type { Company } from "./yc";

export function lookupTerm(input:string){
  const value=input.trim().replace(/^(?:research|find|show|look up)\s+/i,"").trim();
  if(!value || value.length>120 || /\b(?:yc(?:[wsxf]\d+)?|y combinator)\b/i.test(value) && !/ycombinator\.com\/companies\//i.test(value))return "";
  if(/^(?:https?:\/\/|www\.)|^[\w.-]+\.[a-z]{2,}(?:\/|$)/i.test(value)){
    try{
      const url=new URL(/^https?:/i.test(value)?value:"https://"+value);
      if(url.username||url.password)return "";
      const host=url.hostname.replace(/^www\./,"");
      if(host==="ycombinator.com")return /^\/companies\/([a-z0-9-]+)\/?$/i.exec(url.pathname)?.[1]||"";
      return host.includes(".")?host:"";
    }catch{return "";}
  }
  return /^[\p{L}\p{N}][\p{L}\p{N} &.'+()-]{0,69}$/u.test(value)?value:"";
}

export function rankMatches(rows:Company[],term:string){
  const q=term.trim().toLowerCase();
  if(!q)return [];
  return rows.flatMap(row=>{
    const fields=[row.name,row.domain,row.slug].map(s=>s.toLowerCase());
    const score=fields.includes(q)?3:fields.some(s=>s.startsWith(q))?2:fields.some(s=>s.includes(q))?1:0;
    return score?[{row,score}]:[];
  }).sort((a,b)=>b.score-a.score || a.row.name.localeCompare(b.row.name)).map(item=>item.row);
}
