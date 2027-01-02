import { useEffect,useMemo } from "react";
import { useDirectory } from "./directory";
import { Listings } from "./Listings";
import { lookupTerm,rankMatches } from "./lookup";

export function CompanySearch({hash}:{hash:string}){
  let term="";
  try{term=lookupTerm(decodeURIComponent(hash.slice("#company/".length)));}catch{/* invalid link */}
  const feed=useDirectory("",!!term);
  const matches=useMemo(()=>rankMatches(feed.rows,term),[feed.rows,term]);
  useEffect(()=>window.scrollTo(0,0),[hash]);
  return <section className="results">
    <div className="results-heading">
      <a href="#home">← New search</a>
      <h1>Find a YC startup</h1>
      <form className="range-editor" onSubmit={e=>{
        e.preventDefault();
        const input=e.currentTarget.elements.namedItem("company") as HTMLInputElement;
        const next=lookupTerm(input.value);
        if(next)location.hash="company/"+encodeURIComponent(next);
        else{input.setCustomValidity("Enter a company name, domain or YC profile URL.");input.reportValidity();}
      }}>
        <input required name="company" aria-label="Company name, domain or YC profile" defaultValue={term}
          placeholder="Name, domain or YC profile" onInput={e=>e.currentTarget.setCustomValidity("")}/>
        <button>Find company</button>
      </form>
    </div>
    {!term?<p>Enter a company to begin.</p>:feed.loading?<p role="status">Searching YC batches…</p>:
      feed.failed?<button onClick={feed.retry}>Directory unavailable · Retry</button>:
      <><p role="status">{matches.length} {matches.length===1?"match":"matches"} across YC batches · YC OSS</p>
        {matches.length?<Listings rows={matches}/>:<p>Try a shorter name or another domain.</p>}</>}
  </section>;
}
