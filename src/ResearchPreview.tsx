import { Profile } from "./Profile";
import { BatchReport } from "./BatchReport";
import { selectRange } from "./request";
import { profile, type Company } from "./yc";
import "./preview.css";

export function ResearchPreview({ rows, start = 1, end = 5 }: {
  rows: Company[]; start?: number; end?: number;
}) {
  const selected = selectRange(rows, start, end);
  return (
    <section className="selection" aria-label="Research selection" aria-live="polite">
      <strong>{selected.length ? selected.length + " of " + (end - start + 1) + " requested startups" :
        "No companies match this request."}</strong>
      <p className="metadata">YC OSS · Unofficial public listings. Review the selection before requesting AI analysis.</p>
      {selected.length > 0 && <ol start={start}>
        {selected.map(row => (
          <li key={row.id}>
            <Profile row={row}/>
            <p className="metadata">{row.industry} · {row.size ? "Team of "+row.size : "Team size unknown"}</p>
            <p>{row.description}</p>
            {row.site && <a href={row.site} target="_blank" rel="noopener noreferrer">Website ↗</a>}
            <a href={profile(row)}
              target="_blank" rel="noopener noreferrer">YC profile ↗</a>
          </li>
        ))}
      </ol>}
      {selected.length > 0 && <BatchReport key={selected.slice(0,5).map(s=>s.id).join(",")} rows={selected.slice(0,5)} />}
    </section>
  );
}
