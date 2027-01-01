import { ResearchPreview } from "./ResearchPreview";
import { parseRequest } from "./request";
import { useDirectory } from "./directory";
import { useState } from "react";
import "./research.css";

const example = "Research the first 5 startups from YC Winter 2026";

export function ResearchBar() {
  const [request, setRequest] = useState<ReturnType<typeof parseRequest>>();

  const feed = useDirectory(request?.period ?? "", !!request);
  return (
    <form className="research" role="search" aria-label="Startup research"
      onSubmit={(event) => {
        event.preventDefault();
        const prompt = new FormData(event.currentTarget).get("prompt");
        setRequest(parseRequest(String(prompt)));
      }}>
      <div className="research-bar">
        <svg className="sparkle" viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M16.5 4 Q18 0 19.5 4 C22 14 22 14 32 16.5 Q36 18 32 19.5 C22 22 22 22 19.5 32 Q18 36 16.5 32 C14 22 14 22 4 19.5 Q0 18 4 16.5 C14 14 14 14 16.5 4Z"
            stroke="currentColor" strokeWidth="3" />
        </svg>
        <textarea aria-label="Research prompt" name="prompt" defaultValue={example}
          rows={1} required onChange={() => setRequest(undefined)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }} />
        <button type="submit" aria-label="Submit research prompt">
          <svg viewBox="0 0 28 28" width="28" height="28" fill="none" aria-hidden="true">
            <path d="M3 14H25M16 5L25 14 16 23" stroke="currentColor" strokeWidth="2.4"
              strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      <p role="status">{request === null && "Try “Research the first 5 startups from YC Winter 2026” or “Show 2–4 companies from YC Winter 2026”. Free-form AI research is not connected yet."}</p>
      {request && <>
        {feed.loading ? <p role="status">Loading YC companies…</p> :
          feed.failed ? <button type="button" onClick={feed.retry}>Batch unavailable · Retry</button> :
          <ResearchPreview rows={feed.rows}
          start={request.start} end={request.end} />}
        <button type="button" className="close-preview" onClick={() => setRequest(undefined)}>Close preview</button>
      </>}
    </form>
  );
}
