import type { Company } from "./yc";
const sf = "San Francisco";
export const startups = [
  { name: "Turnstone", slug: "turnstone", domain: "turnstone.bot", industry: "AI", city: sf, size: 3,
    description: "Run persistent AI agents on your Mac." },
  { name: "Polymath", slug: "polymath", domain: "polymathlabs.ai", industry: "Developer tools", city: sf, size: 6,
    description: "Test autonomous agents in simulated environments." },
  { name: "Autumn", slug: "autumn-ai", domain: "autumn.ai", industry: "AI", city: sf, size: 4,
    description: "Research people and companies with AI agents." },
  { name: "Ashr", slug: "ashr", domain: "ashr.io", industry: "Developer tools", city: "", size: 2,
    description: "Train and deploy machine learning models." },
  { name: "Cofia", slug: "cofia", domain: "cofia.ai", industry: "Enterprise", city: "", size: 3,
    description: "Find and automate repetitive work across teams." },
  { name: "Aemon", slug: "aemon", domain: "aemon.ai", industry: "AI", city: sf, size: 3,
    description: "Run engineering research experiments with AI." },
].map(company => ({ ...company, investor: "Y Combinator", period: "Winter 2026", status: "Active" }));

type Criteria = {
  investor: string; period: string; industry: string;
  query?: string; location: string; team: string; status: string;
};

export function matchingStartups(filters: Criteria, rows: Company[] = startups) {
  const [min, max] = filters.team.replace("+", "").split("–").map(Number);
  const query = filters.location.trim().toLowerCase();
  return rows.filter(company => {
    const place = company.city === sf ? sf + " California United States USA" : company.city;
    const text = [company.name, company.domain, company.description, company.industry].join(" ").toLowerCase();
    return (!filters.query || text.includes(filters.query.trim().toLowerCase()))
      && (filters.investor === "all investors" || company.investor === filters.investor)
      && company.period.endsWith(filters.period)
      && (!filters.industry || company.industry === filters.industry || company.tags?.some(tag => tag.toLowerCase() === filters.industry.toLowerCase()))
      && place.toLowerCase().includes(query)
      && company.size >= min && company.size <= (max ?? Infinity)
      && (!filters.status || company.status === filters.status);
  });
}
