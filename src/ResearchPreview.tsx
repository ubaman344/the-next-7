import { selectRange } from "./request";
import type { startups } from "./startups";
import "./preview.css";

export function ResearchPreview({ rows, start = 1, end = 5 }: {
  rows: typeof startups; start?: number; end?: number;
}) {
  const selected = selectRange(rows, start, end);
  return (
    <section className="selection" aria-label="Research selection" aria-live="polite">
      <strong>{selected.length ? selected.length + " of " + (end - start + 1) + " requested startups" :
        "No sample companies match this request."}</strong>
      <p className="metadata">Sample data from YC Winter 2026. No AI research has run.</p>
      {selected.length > 0 && <ol start={start}>
        {selected.map(row => (
          <li key={row.domain}>
            <strong>{row.name}</strong> · {row.industry}
            <p>{row.description}</p>
            <a href={"https://" + row.domain} target="_blank" rel="noopener noreferrer">Website ↗</a>
            <a href={"https://www.ycombinator.com/companies/" + row.slug}
              target="_blank" rel="noopener noreferrer">YC profile ↗</a>
          </li>
        ))}
      </ol>}
    </section>
  );
}
