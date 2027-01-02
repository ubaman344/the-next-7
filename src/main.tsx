import { CompanySearch } from "./CompanySearch";
import { Results } from "./Results";
import { readResearch } from "./request";
import { Outreach } from "./Outreach";
import { Listings } from "./Listings";
import { Investors } from "./Investors";
import { useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import "./theme.css";
import { Greeting } from "./GreetingPanel";
import { Header, type Page } from "./Header";

function subscribe(update: () => void) {
  window.addEventListener("hashchange", update);
  return () => window.removeEventListener("hashchange", update);
}

function currentPage(): Page {
  const key = location.hash.slice(1);
  return key === "discover" || key === "saved" || key === "outreach" ? key : "home";
}

function App() {
  const hash = useSyncExternalStore(subscribe, () => location.hash);
  const page = currentPage();
  const request = readResearch(hash);
  if(hash.startsWith("#company/"))return <><Header current="research"/><main><CompanySearch key={hash} hash={hash}/></main></>;
  if(hash.startsWith("#research/"))return <>
    <Header current="research"/>
    <main>{request ? <Results key={hash} request={request}/> : <p>Invalid research link. <a href="#home">New search</a></p>}</main>
  </>;
  return (
    <>
      <Header current={page} />
      <main>
        {page === "home" && <Greeting />}
        <section aria-live="polite">
          {page === "saved" ? (
            <><h2>Saved startups</h2><Listings savedOnly /></>
          ) : page === "outreach" ? (
            <Outreach />
          ) : (
            <Investors />
          )}
        </section>
      </main>
    </>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
