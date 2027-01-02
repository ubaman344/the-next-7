const terms: Record<string,string> = {
  w:"Winter", winter:"Winter", s:"Summer", summer:"Summer",
  x:"Spring", spring:"Spring", f:"Fall", fall:"Fall",
};

export function parseRequest(input: string) {
  const text = input.trim().toLowerCase().replace(/\s+/g," ")
    .replace(/[.!?]$/, "").replace(/^(?:please )?(?:research|show|find|select|compare) (?:the )?/, "")
    .replace("y combinator", "yc")
    .replace(/\byc (20\d\d) (winter|spring|summer|fall)\b/,"yc $2 $1");
  const batch = /\byc\s*(winter|spring|summer|fall|w|s|x|f)\s*(20\d\d|\d\d)\b/.exec(text);
  if (!batch) return null;
  const year = batch[2].length === 2 ? "20" + batch[2] : batch[2];
  const period = terms[batch[1]] + " " + year;
  const rest = batch.index === 0
    ? text.slice(batch[0].length).replace(/^[ ,:]+/, "")
    : text.endsWith(batch[0]) ? text.slice(0,batch.index).trim().replace(/ (?:from|in)$/, "") : null;
  if (rest === null) return null;
  if(!rest)return {period,start:1,end:5};
  const single=/^(?:company|startup) #?(\d+)$/.exec(rest);
  if(single){
    const n=Number(single[1]);
    return Number.isSafeInteger(n) && n>0 ? {period,start:n,end:n} : null;
  }
  const range = rest.replace(/^(?:the )?(?:startups|companies) /,"")
    .replace(/ (?:startups|companies)$/,"");
  const match = /^(?:first (\d+)|(\d+)\s*(?:-|–|to|through)\s*(\d+))$/.exec(range);
  if (!match) return null;
  const start = Number(match[2] ?? 1);
  const end = Number(match[1] ?? match[3]);
  if (!Number.isSafeInteger(end) || start < 1 || end < start) return null;
  return { start, end, period };
}

export function selectRange<T>(rows: T[], start: number, end: number) {
  return rows.slice(start - 1, end);
}

export type ResearchRange = NonNullable<ReturnType<typeof parseRequest>>;

export function researchHash({period,start,end}:ResearchRange) {
  return "#research/"+period.replace(" ","-")+"/"+start+"-"+end;
}

export function readResearch(hash:string) {
  const match=/^#research\/(Winter|Summer|Spring|Fall)-(20\d\d)\/(\d+)-(\d+)$/.exec(hash);
  return match && parseRequest("YC "+match[1]+" "+match[2]+", "+match[3]+"-"+match[4]);
}

export function adjacent({period,start,end}:ResearchRange,total:number) {
  const width=end-start+1;
  const previousEnd=Math.min(total,start-1);
  return {
    previous:previousEnd>0 ? researchHash({period,start:Math.max(1,previousEnd-width+1),end:previousEnd}) : null,
    next:end<total ? researchHash({period,start:end+1,end:end+width}) : null,
  };
}
