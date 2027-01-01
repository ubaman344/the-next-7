import { useEffect, useRef } from "react";
import { ResearchPreview } from "./ResearchPreview";
import type { ResearchRange } from "./request";
import { useDirectory } from "./directory";

export function Results({request}:{request:ResearchRange}) {
  const feed=useDirectory(request.period);
  const title=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{title.current?.focus({preventScroll:true});window.scrollTo(0,0);},[]);
  return <section className="results">
    <div className="results-heading"><a href="#home">← New search</a>
    <h1 ref={title} tabIndex={-1}>YC {request.period}</h1>
    <p>Companies {request.start}–{request.end}{!!feed.rows.length && " · "+feed.rows.length+" in batch"}</p></div>
    {feed.loading ? <p role="status">Loading YC companies…</p> :
      feed.failed ? <p role="alert">Batch unavailable. <button onClick={feed.retry}>Retry</button></p> :
      <ResearchPreview rows={feed.rows} {...request}/>}
  </section>;
}
