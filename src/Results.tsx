import { useEffect, useRef, useState } from "react";
import { ResearchPreview } from "./ResearchPreview";
import { researchHash, adjacent, type ResearchRange } from "./request";
import { useDirectory } from "./directory";

export function Results({request}:{request:ResearchRange}) {
  const [notice,setNotice]=useState("");
  const feed=useDirectory(request.period);
  const links=adjacent(request,feed.rows.length);
  const title=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{title.current?.focus({preventScroll:true});window.scrollTo(0,0);},[]);
  return <section className="results">
    <div className="results-heading"><a href="#home">← New search</a>
    <h1 ref={title} tabIndex={-1}>YC {request.period}</h1>
    <p>Companies {request.start}–{feed.rows.length>=request.start ? Math.min(request.end,feed.rows.length) : request.end}{!!feed.rows.length && " · "+feed.rows.length+" in batch"}</p>
    {!!feed.rows.length && <form className="range-editor" onSubmit={e=>{
      e.preventDefault();
      const form=e.currentTarget, data=new FormData(form);
      const start=Number(data.get("start")),end=Number(data.get("end"));
      const field=form.elements.namedItem("end") as HTMLInputElement;
      field.setCustomValidity(end<start?"End must be at least the starting position.":"");
      if(form.reportValidity()) location.hash=researchHash({...request,start,end});
    }} onInput={e=>{(e.currentTarget.elements.namedItem("end") as HTMLInputElement).setCustomValidity("");}}>
      <label>From <input name="start" type="number" min={1} max={feed.rows.length} required defaultValue={Math.min(request.start,feed.rows.length)}/></label>
      <label>To <input name="end" type="number" min={1} max={feed.rows.length} required defaultValue={Math.min(request.end,feed.rows.length)}/></label>
      <button type="submit">Show range</button>
      <button type="button" onClick={async()=>{
        try{await navigator.clipboard.writeText(location.href);setNotice("Current range link copied. Selections and notes stay private.");}
        catch{setNotice("Copy the current address from your browser.");}
      }}>Copy range link</button>
      <small role="status">{notice}</small>
    </form>}
    {(links.previous || links.next) && <nav aria-label="Company ranges">
      {links.previous && <a href={links.previous}>← Previous range</a>}
      {links.next && <a href={links.next}>Next range →</a>}
    </nav>}</div>
    {feed.loading ? <p role="status">Loading YC companies…</p> :
      feed.failed ? <p role="alert">Batch unavailable. <button onClick={feed.retry}>Retry</button></p> :
      <ResearchPreview rows={feed.rows} {...request}/>}
  </section>;
}
