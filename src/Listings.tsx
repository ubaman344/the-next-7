import { Profile } from "./Profile";
import { useState } from "react";
import { profile, type Company } from "./yc";
import { useDirectory } from "./directory";
import "./listings.css";

const storageKey = "tn7:saved";
const pageSize = 10;

function readSaved(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function Listings({ rows = [], savedOnly = false }: {
  rows?: Company[]; savedOnly?: boolean;
}) {
  const [saved, setSaved] = useState(readSaved);
  const [limit, setLimit] = useState(pageSize);
  const [error, setError] = useState(false);
  const feed = useDirectory("", savedOnly && saved.length > 0);
  if (feed.loading) return <p>Loading saved companies…</p>;
  if (feed.failed) return <button onClick={feed.retry}>Reload saved companies</button>;
  const matches = savedOnly ? feed.rows.filter(row => saved.includes("yc:" + row.id) || saved.includes(row.domain)) : rows;

  function toggle(domain: string) {
    const next = saved.includes(domain) ? saved.filter(id => id !== domain) : [...saved, domain];
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setSaved(next);
      setError(false);
    } catch {
      setError(true);
    }
  }

  return (
    <section className="listings" aria-label="Startup listings">
      {error && <p role="alert">Could not update bookmarks. Check browser storage permissions.</p>}
      {matches.length === 0 && <p>{savedOnly
        ? "Bookmark a startup to see it here."
        : "No matches. Try another batch or clear your filters."}</p>}
      {matches.slice(0, limit).map(row => {
        const { name, domain, description, industry, city, size } = row;
        const id = saved.includes(domain) ? domain : "yc:" + row.id;
        const marked = saved.includes(id);
        return (
          <article key={row.id}>
            <div className="company-mark" aria-hidden="true">{name.slice(0, 1)}
              {row.logo && <img loading="lazy" referrerPolicy="no-referrer" alt="" src={row.logo}
                onError={e => { e.currentTarget.hidden = true; }} />}
            </div>
            <div className="identity"><Profile row={row} /><span>{domain}</span></div>
            <p className="description">{description}</p>
            <p className="metadata">{[industry, city, size ? size + (size === 1 ? " person" : " people") : "", row.period, row.status].filter(Boolean).join("  ·  ")}</p>
            <div className="row-actions">
              <button aria-label={"Bookmark " + name} aria-pressed={marked} onClick={() => toggle(id)}>
                <svg viewBox="0 0 28 32" fill={marked ? "currentColor" : "none"} aria-hidden="true">
                  <path d="M4 29V5Q4 3 6 3H22Q24 3 24 5V29L14 22Z" />
                </svg>
              </button>
              <a href={row.site || profile(row)} target="_blank" rel="noopener noreferrer"
                aria-label={"Open " + name + " website in a new tab"}>
                <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
                  <path d="M4 24 24 4M8 4H24V20" />
                </svg>
              </a>
            </div>
          </article>
        );
      })}
      {limit < matches.length && <button className="load-more" onClick={() => setLimit(limit + pageSize)}>
        Load more <span aria-hidden="true">↓</span>
      </button>}
      <small>{Math.min(limit, matches.length)} of {matches.length} · Bookmarks stay in this browser</small>
    </section>
  );
}
