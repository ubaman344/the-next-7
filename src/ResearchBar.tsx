import { parseRequest, researchHash } from "./request";
import { lookupTerm } from "./lookup";
import { useState } from "react";
import "./research.css";

const example = "Research the first 5 startups from YC Winter 2026";

export function ResearchBar() {
  const [request, setRequest] = useState<ReturnType<typeof parseRequest>>();


  return (
    <form className="research" role="search" aria-label="Startup research"
      onSubmit={(event) => {
        event.preventDefault();
        const prompt = new FormData(event.currentTarget).get("prompt");
        const parsed=parseRequest(String(prompt));
        const term=lookupTerm(String(prompt));
        if(parsed)location.hash=researchHash(parsed);
        else if(term)location.hash="company/"+encodeURIComponent(term);
        else setRequest(null);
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
      <a className="company-search-link" href="#company/">Search by company name or domain →</a>
      <p className="search-hint">For GTM or proposals, open a company first. Enter your target buyer and goal in its research panel.</p>
      <p role="status">{request === null && "Try “Research the first 5 startups from YC Winter 2026” or “YC W26, companies 2–4”. Enter just a batch for the first five, or use “YC W26 company 7”."}</p>
    </form>
  );
}
