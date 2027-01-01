import { useEffect, useState } from "react";
import { decodeCompanies, feedPath, type Company } from "./yc";

const base = "https://yc-oss.github.io/api/";
const cache = new Map<string, { time: number; result: Promise<Company[]> }>();

async function get(path: string) {
  const response = await fetch(base + path + ".json", {
    signal: AbortSignal.timeout(20000), referrerPolicy: "no-referrer",
  });
  if (!response.ok) throw Error("Feed unavailable");
  return response.json();
}

function load(period: string) {
  const path = feedPath(period);
  const hit = cache.get(path);
  if (hit && Date.now() - hit.time < 600000) return hit.result;
  const result = get(path).then(data => decodeCompanies(data, path.startsWith("batches/") ? period : ""))
    .catch(error => { cache.delete(path); throw error; });
  if (cache.size >= 8) cache.delete(cache.keys().next().value!);
  cache.set(path, { time: Date.now(), result });
  return result;
}

export function useDirectory(period: string, enabled = true) {
  const [attempt, setAttempt] = useState(0);
  const [data, setData] = useState<{ key: string; rows: Company[]; time: string; failed?: boolean }>();
  const key = JSON.stringify([period, attempt]);
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    load(period).then(rows => {
      if (active) setData({ key, rows: rows.filter(row => row.period.endsWith(period)),
        time: new Date(cache.get(feedPath(period))?.time ?? Date.now()).toLocaleTimeString() });
    }).catch(() => {
      if (active) setData({ key, rows: [], time: "", failed: true });
    });
    return () => { active = false; };
  }, [period, enabled, key]);
  const current = enabled && data?.key === key ? data : undefined;
  return { rows: current?.rows ?? [], loading: enabled && !current, failed: current?.failed,
    time: current?.time, retry: () => { cache.delete(feedPath(period)); setAttempt(n => n + 1); } };
}

export function useBatches(enabled: boolean) {
  const [batches, setBatches] = useState<string[]>([]);
  useEffect(() => {
    if (!enabled) return;
    get("meta").then(data => {
      const names = Object.keys(data.batches).filter(key => /^(winter|spring|summer|fall)-\d{4}$/.test(key))
        .map(key => key[0].toUpperCase() + key.slice(1).replace("-", " "));
      setBatches(names);
    }).catch(() => setBatches([]));
  }, [enabled]);
  return batches;
}
