import { useState } from "react";
import { startups } from "./startups";
import "./listings.css";

const storageKey = "tn7:saved";
const pageSize = 3;

function readSaved(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function Listings({ rows = startups, savedOnly = false }: {
  rows?: typeof startups; savedOnly?: boolean;
}) {
  const [saved, setSaved] = useState(readSaved);
  const [limit, setLimit] = useState(pageSize);
  const [error, setError] = useState(false);
  const matches = savedOnly ? rows.filter(row => saved.includes(row.domain)) : rows;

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
        : "No sample matches. Try Y Combinator, Winter 2026, with all industries."}</p>}
      {matches.map(({ name, domain, description, industry, city, size }, index) => {
        if (index >= limit) return null;
        const marked = saved.includes(domain);
        return (
          <article key={domain}>
            <img alt="" width="92" height="92"
              src={"/startups/" + domain + (domain === "polymathlabs.ai" ? ".svg" : ".png")} />
            <div className="identity"><h3>{name}</h3><span>{domain}</span></div>
            <p className="description">{description}</p>
            <p className="metadata">{[industry, city, size + " people"].filter(Boolean).join("  ·  ")}</p>
            <div className="row-actions">
              <button aria-label={"Bookmark " + name} aria-pressed={marked} onClick={() => toggle(domain)}>
                <svg viewBox="0 0 28 32" fill={marked ? "currentColor" : "none"} aria-hidden="true">
                  <path d="M4 29V5Q4 3 6 3H22Q24 3 24 5V29L14 22Z" />
                </svg>
              </button>
              <a href={"https://" + domain} target="_blank" rel="noopener noreferrer"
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
      <small>Sample data · YC Winter 2026 · Bookmarks stay in this browser</small>
    </section>
  );
}
