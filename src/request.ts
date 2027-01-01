export function parseRequest(input: string) {
  const text = input.trim().replace(/\s+/g, " ");
  const match = /^(?:please )?(?:research|show|find|select) (?:the )?(?:first (\d+)|(\d+)\s*(?:-|–|to)\s*(\d+)) (?:startups|companies) (?:from|in) (?:yc|y combinator) (winter|spring|summer|fall) (\d{4})[.!?]?$/i.exec(text);
  if (!match) return null;
  const start = Number(match[2] ?? 1);
  const end = Number(match[1] ?? match[3]);
  if (!Number.isSafeInteger(end) || start < 1 || end < start) return null;
  const season = match[4][0].toUpperCase() + match[4].slice(1).toLowerCase();
  return { start, end, period: season + " " + match[5] };
}

export function selectRange<T>(rows: T[], start: number, end: number) {
  return rows.slice(start - 1, end);
}
