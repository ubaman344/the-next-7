import { useState } from "react";
import { picksFor,putList,type Shortlist } from "./saved";
import type { Company } from "./yc";

const key="tn7:shortlists:v1";
function read():Shortlist[]|null{
  try{
    const lists=JSON.parse(localStorage.getItem(key)||"[]");
    if(!Array.isArray(lists))return null;
    return lists.reduce((prev:Shortlist[],l:Shortlist)=>putList(prev,l.name,l.ids),[]);
  }catch{return null;}
}

export function Shortlists({bookmarks,picked,open}:{bookmarks:Company[];picked:number[];open:(ids:number[])=>void}){
  const [lists,setLists]=useState(read);
  const [notice,setNotice]=useState("");
  if(!lists)return <p role="alert">Shortlists could not be read. Existing data was left untouched.</p>;
  function write(next:Shortlist[],message:string){
    try{
      if(JSON.stringify(read())!==JSON.stringify(lists))return setNotice("Shortlists changed in another tab. Reload before editing.");
      localStorage.setItem(key,JSON.stringify(next));setLists(next);setNotice(message);
    }catch{setNotice("Could not save. Check browser storage.");}
  }
  function save(name:string|null,ids:number[],original=""){
    if(name===null || !lists)return;
    try{write(putList(lists,name,ids,original),"Saved "+name.trim()+" in this browser.");}
    catch(e){setNotice((e as Error).message);}
  }
  return <div className="named-lists">
    <button disabled={!picked.length} onClick={()=>save(prompt("Name this shortlist"),picked)}>Save as shortlist</button>
    <small role="status">{notice}</small>
    <details>
      <summary>My shortlists ({lists.length})</summary>
      <p>Saved on this browser. Opening a list replaces the current comparison and skips removed bookmarks.</p>
      {lists.map(list=>{
        const available=picksFor(bookmarks,list.ids);
        return <div key={list.name}>
          <button disabled={!available.length} onClick={()=>{
            open(available.map(r=>r.id!));
            setNotice("Opened "+available.length+" of "+list.ids.length+" companies in "+list.name+".");
          }}>{list.name} ({available.length}/{list.ids.length})</button>
          <button disabled={!picked.length} onClick={()=>{
            if(confirm("Replace "+list.name+" with the current selection?"))save(list.name,picked,list.name);
          }}>Update</button>
          <button onClick={()=>save(prompt("Rename shortlist",list.name),list.ids,list.name)}>Rename</button>
          <button onClick={()=>{
            if(confirm("Delete "+list.name+"? Bookmarks stay saved."))write(lists.filter(l=>l.name!==list.name),"Shortlist deleted.");
          }}>Delete</button>
        </div>;
      })}
    </details>
  </div>;
}
