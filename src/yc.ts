export type Company = {
  source?:string; snapshot?:string;
  name: string; slug: string; domain: string; industry: string; city: string;
  size: number; description: string; investor: string; period: string; status: string;
  category?: string; launched?: string;
  stage?: string; hiring?: boolean;
  id?: number; site?: string; logo?: string; tags?: string[];
};

export function decodeCompanies(raw: unknown, batch = ""): Company[] {
  if (!Array.isArray(raw)) throw Error("Invalid feed");
  const seen = new Set<number>();
  const rows: Company[] = [];
  for (const item of raw) {
    if (!item || !Number.isSafeInteger(item.id) || seen.has(item.id) ||
        typeof item.name !== "string" || typeof item.slug !== "string" ||
        typeof item.batch !== "string" || (batch && item.batch !== batch)) continue;
    seen.add(item.id);
    let site = "", domain = "";
    try {
      const url = new URL(item.website);
      if (["http:", "https:"].includes(url.protocol) && !url.username && !url.password) {
        site = url.href;
        domain = url.hostname.replace(/^www\./, "");
      }
    } catch { /* A missing website falls back to the YC profile. */ }
    const tags = Array.isArray(item.tags) ? item.tags.filter((t: unknown) => typeof t === "string") : [];
    const category = String(item.subindustry || "").split(" -> ").pop();
    const topics = [...new Set([category, ...tags])].filter(t => t && t !== item.industry);
    rows.push({
      category: category?.trim(),
      launched: Number.isInteger(item.launched_at) && item.launched_at > 0 && item.launched_at < 4102444800
        ? new Date(item.launched_at * 1000).toISOString().slice(0,10) : undefined,
      stage: typeof item.stage === "string" ? item.stage : "",
      hiring: typeof item.isHiring === "boolean" ? item.isHiring : undefined,
      id: item.id, name: item.name, slug: item.slug, domain, site, tags,
      logo: /^https:\/\/(bookface-images\.s3\.amazonaws\.com|bookface-images\.s3\.us-west-2\.amazonaws\.com|bookface\.ycombinator\.com)\//.test(item.small_logo_thumb_url)
        ? item.small_logo_thumb_url : "",
      industry: String(item.industry || "Unspecified"), city: String(item.all_locations || ""),
      size: Number.isInteger(item.team_size) && item.team_size > 0 ? item.team_size : 0,
      description: topics.slice(0, 4).join(" · ") || String(item.stage || "Startup"),
      investor: "Y Combinator", period: item.batch, status: String(item.status || "Unknown"),
    });
  }
  if (raw.length && !rows.length) throw Error("Unexpected batch");
  return rows;
}

export function feedPath(period: string) {
  if (/^(Winter|Spring|Summer|Fall) \d{4}$/.test(period))
    return "batches/" + period.toLowerCase().replace(" ", "-");
  if (!period || /^\d{4}$/.test(period)) return "companies/all";
  throw Error("Invalid batch");
}

export function profile(row: Company) {
  return row.source || "https://www.ycombinator.com/companies/" + encodeURIComponent(row.slug);
}
