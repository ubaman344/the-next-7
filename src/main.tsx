import { createRoot } from "react-dom/client";
import "./theme.css";

function App() {
  return (
    <main>
      <p className="brand">The Next 7</p>
      <section className="hero">
        <h1>Good morning,<br />Aman.</h1>
      </section>
      <h2>Discover startups</h2>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
