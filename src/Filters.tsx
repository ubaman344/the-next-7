import { ResearchPreview } from "./ResearchPreview";
import { portfolios, useBatches, useDirectory } from "./directory";
import { Listings } from "./Listings";
import { matchingStartups } from "./startups";
import { useState } from "react";
import "./filters.css";

const industries = ["AI", "Developer tools", "Fintech", "Healthcare", "Education",
  "Consumer", "Enterprise", "Industrial", "Climate", "Other"];
const years = Array.from({ length: new Date().getFullYear() - 2004 },
  (_, index) => new Date().getFullYear() - index);

export function Filters({ investor }: { investor: string }) {
  const yc = investor === "Y Combinator";
  const batches = useBatches(yc);
  const [period, setPeriod] = useState(yc ? "Winter 2026" : "");
  const [order, setOrder] = useState("");
  const [query, setQuery] = useState("");
  const [industry, setIndustry] = useState("");
  const [location, setLocation] = useState("");
  const [team, setTeam] = useState("");
  const [status, setStatus] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [preview, setPreview] = useState(false);
  const count = [location.trim(), team, status].filter(Boolean).length;
  const criteria = [query.trim(), period, industry, location.trim(), team && team + " people", status]
    .filter(Boolean).join(", ");
  const feed = useDirectory(period, true, investor);
  const rows = matchingStartups({ query, investor, period, industry, location, team, status }, feed.rows);
  const availableYears=yc?years:Array.from({length:years.length+6},(_,i)=>new Date().getFullYear()-i);
  const options = [...new Set([...(yc?industries:[]), ...feed.rows.map(row => row.industry), industry])].filter(Boolean);
  if (order === "name") rows.sort((a,b) => a.name.localeCompare(b.name));
  if (order === "largest") rows.sort((a,b) => b.size - a.size);
  if (order === "smallest") rows.sort((a,b) => (a.size || Infinity) - (b.size || Infinity));
  const prompt = "Research the first 5 startups from " + investor +
    (criteria ? " matching " + criteria : "") + ".";

  return (
    <section className="startup-filters" aria-label="Startup filters">
      <div className="toolbar">
        <select aria-label={yc ? "Year and batch" : "Year"} value={period}
          onChange={e => setPeriod(e.target.value)}>
          <option value="">All years</option>
          {availableYears.filter(year => !batches.length || batches.some(b => b.endsWith(String(year)))).map(year => yc ? (
            <optgroup key={year} label={String(year)}>
              <option value={year}>All {year}</option>
              {["Winter", "Spring", "Summer", "Fall"].filter(s => !batches.length || batches.includes(s + " " + year)).map(season =>
                <option key={season}>{season} {year}</option>)}
            </optgroup>
          ) : <option key={year}>{year}</option>)}
        </select>
        <select aria-label="Industry" value={industry} onChange={e => setIndustry(e.target.value)}>
          <option value="">All industries</option>
          {options.map(name => <option key={name} value={name}>{name}</option>)}
        </select>
        <input className="lookup" type="search" value={query} onChange={e => setQuery(e.target.value)}
          aria-label="Search companies" placeholder="Company, domain or topic" />
        <button className="filter-toggle" aria-expanded={expanded} aria-controls="advanced"
          onClick={() => setExpanded(!expanded)}>
          <svg viewBox="0 0 32 32" width="32" height="32" fill="var(--toolbar)"
            stroke="var(--action)" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M2 9h28M2 23h28" /><circle cx="20" cy="9" r="4.5" /><circle cx="11" cy="23" r="4.5" />
          </svg>
          Filters{count > 0 && " (" + count + ")"}
        </button>
        <button disabled={!rows.length} className="primary research-five" aria-expanded={preview} aria-controls="draft"
          onClick={() => setPreview(!preview)}>
          Research 5
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M3 21 21 3M5 3h16v16" stroke="currentColor" strokeWidth="2.4" />
          </svg>
        </button>
      </div>
      <div id="advanced" hidden={!expanded}>
        <label>Location<input placeholder="City or country" value={location}
          onChange={e => setLocation(e.target.value)} /></label>
        {(yc||investor==="all investors") && <label>Team size<select value={team} onChange={e => setTeam(e.target.value)}>
          <option value="">Any size</option>
          {["1–5", "6–10", "11–50", "51–200", "201+"].map(size => <option key={size}>{size}</option>)}
        </select></label>}
        <label>Status<select value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">Any status</option>
          {[...new Set(feed.rows.map(r=>r.status))].map(s=><option key={s}>{s}</option>)}
        </select></label>
        <button onClick={() => { setLocation(""); setTeam(""); setStatus(""); }}>Clear advanced</button>
      </div>
      <div id="draft" hidden={!preview || !rows.length}>
        <strong>Research preview</strong>
        <p>{prompt}</p>
        {preview && <ResearchPreview rows={rows} />}
      </div>
      {!yc && <div className="portfolio-info">
        <p>Public portfolio listings · Partial coverage. Years reflect each source’s listing or initial investment year. Team and hiring data may be unavailable.</p>
        {portfolios.filter(([,name])=>investor===name||investor==="all investors").map(([key,name,url])=>
          <a key={key} href={url} target="_blank" rel="noreferrer">{name} ↗</a>)}
        {investor==="all investors" && <p>Includes YC OSS. A company backed by multiple investors may appear more than once.</p>}
      </div>}
      {!!feed.snapshots.length && <p className="feed">Backup listings · {feed.snapshots.join(", ")}</p>}
      {feed.errors.length>0 && <p role="alert">Unavailable · {feed.errors.join(", ")} <button onClick={feed.retry}>Retry</button></p>}
      {
        feed.loading && !feed.rows.length ? <p className="feed" role="status">Loading startups…</p> :
        feed.failed ? null :
        <>
          <div className="feed">
            <span>{rows.length} of {feed.rows.length} · {yc?"YC OSS · Unofficial":investor} · {feed.loading?"Loading more…":"Loaded"} {feed.time}</span>
            <select aria-label="Sort companies" value={order} onChange={e => setOrder(e.target.value)}>
              <option value="">Directory order</option><option value="name">Name A–Z</option>
              <option value="smallest">Smallest teams</option><option value="largest">Largest teams</option>
            </select>
            <button onClick={feed.retry}>Refresh</button>
          </div>
          <Listings key={JSON.stringify([order, query.trim(), period, industry, location, team, status])} rows={rows} />
        </>}
    </section>
  );
}
