import { useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import "./theme.css";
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
  const page = useSyncExternalStore(subscribe, currentPage);
  return (
    <>
      <Header current={page} />
      <main>
        {page === "home" && (
          <section className="hero">
            <h1>Good morning,<br />Aman.</h1>
          </section>
        )}
        <section aria-live="polite">
          {page === "saved" ? (
            <><h2>Saved startups</h2><p>Your bookmarked startups will appear here.</p></>
          ) : page === "outreach" ? (
            <><h2>Outreach</h2><p>Your proposals and follow-ups will appear here.</p></>
          ) : (
            <h2>Discover startups</h2>
          )}
        </section>
      </main>
    </>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
