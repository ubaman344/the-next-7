import { ResearchBar } from "./ResearchBar";
import { Mountain } from "./Mountain";
import { useEffect, useState } from "react";
import { greetingAt } from "./greeting";

export function Greeting() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let timer: number;
    function refresh() {
      window.clearTimeout(timer);
      const current = new Date();
      setNow(current);
      timer = window.setTimeout(refresh, 60_000 - current.getTime() % 60_000);
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const { period, label } = greetingAt(now);
  return (
    <section className="hero">
      <Mountain />
      <time className="eyebrow" dateTime={now.toISOString()}>{label}</time>
      <h1>Good {period},<br />Aman.</h1>
      <ResearchBar />
    </section>
  );
}
