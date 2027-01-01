export function candidates(report:string) {
  const result:{name:string;role:string;work:string;question:string}[]=[];
  for(const block of report.replaceAll("**","").split(/^\s*(?:[-*]|\d+[.)])?\s*Name:[ \t]*/gim).slice(1)){
    const [name,...lines]=block.split(/\r?\n/);
    const read=(label:string)=>{
      const line=lines.find(s=>s.trim().toLowerCase().startsWith(label+":"));
      const value=line?.slice(line.indexOf(":")+1).trim() || "";
      return /^(not listed|unknown|n\/a|not provided)\.?$/i.test(value) ? "" : value;
    };
    if(!name.trim() || name.length>100 || /^(unknown|not listed|n\/a)$/i.test(name.trim()))continue;
    result.push({name:name.trim(),role:read("role"),work:read("past work"),question:read("customer discovery question")});
  }
  return result;
}
