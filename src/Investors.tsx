import { Filters } from "./Filters";
import { useState } from "react";
import "./investors.css";

const investors = [
  ["yc", "Y Combinator"],
  ["antler", "Antler"],
  ["a16z", "Andreessen Horowitz (a16z)"],
  ["techstars", "Techstars"],
];

function Arrow() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 20 20 4M6 4h14v14" stroke="currentColor" strokeWidth="2.25" />
    </svg>
  );
}

export function Investors() {
  const [selected, setSelected] = useState(() => {
    const saved = sessionStorage.getItem("investor");
    return saved === "all" || investors.some(([key]) => key === saved) ? saved! : "yc";
  });

  function select(key: string) {
    setSelected(key);
    sessionStorage.setItem("investor", key);
  }

  return (
    <div className="discovery">
      <div className="discovery-heading">
        <h2>Discover startups</h2>
        <button className="all-investors" aria-pressed={selected === "all"}
          onClick={() => select("all")}>All investors <Arrow /></button>
      </div>
      <div className="investors" role="group" aria-label="Filter by investor">
        {investors.map(([key, name]) => (
          <button key={key} aria-label={name} aria-pressed={selected === key}
            onClick={() => select(key)}>
            <img className={key} src={"/investors/" + key + ".svg"} alt="" />
            {key === "yc" && "Y Combinator"}
            {selected !== key && <Arrow />}
          </button>
        ))}
      </div>
      <Filters key={selected} investor={investors.find(([key]) => key === selected)?.[1] ?? "all investors"} />
    </div>
  );
}
