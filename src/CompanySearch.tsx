import { useEffect,useMemo } from "react";
import { useDirectory } from "./directory";
import { Listings } from "./Listings";
import { lookupTerm,rankMatches } from "./lookup";

export function CompanySearch({hash}:{hash:string}){
  let term="";
  try{term=lookupTerm(decodeURIComponent(hash.slice("#company/".length)));}catch{/* invalid link */}
  const feed=useDirectory("",!!term,"all investors");
  const matches=useMemo(()=>rankMatches(feed.rows,term),[feed.rows,term]);
  useEffect(()=>window.scrollTo(0,0),[hash]);
  return <section className="results">
    <div className="results-heading">
      <a href="#home">← New search</a>
      <h1>Find a startup</h1>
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
    <small>YC OSS and public Antler, a16z and Techstars listings. Coverage varies. Each investor listing has its own notes.</small>
    {!!feed.snapshots.length && <p>Backup listings · {feed.snapshots.join(", ")}</p>}
    {!term?<p>Enter a company to begin.</p>:feed.loading && !matches.length?<p role="status">Searching portfolios…</p>:
      feed.failed?<button onClick={feed.retry}>Directory unavailable · Retry</button>:
      <><p role="status">{matches.length} {matches.length===1?"match":"matches"} across investor listings {feed.loading?"· Searching more…":""}{feed.errors.length?" · Unavailable: "+feed.errors.join(", "):""}</p>
        {matches.length?<Listings key={term} rows={matches}/>:<p>Try a company name like Menza or a domain. To research a target audience, open a company and choose GTM opportunity analysis.</p>}</>}
  </section>;
}
