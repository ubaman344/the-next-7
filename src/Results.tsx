import { useEffect, useRef } from "react";
import { ResearchPreview } from "./ResearchPreview";
import { adjacent, type ResearchRange } from "./request";
import { useDirectory } from "./directory";

export function Results({request}:{request:ResearchRange}) {
  const feed=useDirectory(request.period);
  const links=adjacent(request,feed.rows.length);
  const title=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{title.current?.focus({preventScroll:true});window.scrollTo(0,0);},[]);
  return <section className="results">
    <div className="results-heading"><a href="#home">← New search</a>
    <h1 ref={title} tabIndex={-1}>YC {request.period}</h1>
    <p>Companies {request.start}–{feed.rows.length>=request.start ? Math.min(request.end,feed.rows.length) : request.end}{!!feed.rows.length && " · "+feed.rows.length+" in batch"}</p>
    {(links.previous || links.next) && <nav aria-label="Company ranges">
      {links.previous && <a href={links.previous}>← Previous range</a>}
      {links.next && <a href={links.next}>Next range →</a>}
    </nav>}</div>
    {feed.loading ? <p role="status">Loading YC companies…</p> :
      feed.failed ? <p role="alert">Batch unavailable. <button onClick={feed.retry}>Retry</button></p> :
      <ResearchPreview rows={feed.rows} {...request}/>}
  </section>;
}
