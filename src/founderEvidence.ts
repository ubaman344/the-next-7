export type Founder = {name:string;role:string;source:string;bio:string;date:string};
export function founderEvidence(people:Founder[]){
  return people.map((person,i)=>{
    const checked=new Date(person.date);
    if(!Number.isFinite(+checked) || checked.toISOString().slice(0,10)!==person.date || +checked>Date.now())
      throw Error("Enter a valid check date through today (UTC).");
    const url=URL.parse(person.source);
    if(!url || !["https:","http:"].includes(url.protocol) || url.username || url.password ||
       !person.name.trim() || !person.date || !person.bio.trim())
      throw Error("Founder "+(i+1)+" needs a name, public URL, date and professional evidence.");
    url.search=""; url.hash="";
    return ["[F"+(i+1)+"] "+person.name,person.role,url.href,"Checked "+person.date,person.bio].join("\n");
  }).join("\n\n");
}
