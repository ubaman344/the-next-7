import "./header.css";
import { Account } from "./Account";

export const pages = {
  home: "Home",
  discover: "Discover",
  saved: "Saved",
  outreach: "Outreach",
};

export type Page = keyof typeof pages;

export function Header({ current }: { current: Page | "research" }) {
  return (
    <header className="site-header">
      <a className="brand" href="#home">
        <img src="/seven.svg" width="46" height="48" alt="" />
        The Next 7
      </a>
      <nav aria-label="Main">
        {Object.entries(pages).map(([key, label]) => (
          <a key={key} href={"#" + key} aria-current={current === key ? "page" : undefined}>
            {label}
          </a>
        ))}
      </nav>
      <Account />
    </header>
  );
}
