import { compareFacts } from "./compareFacts";
import { PrintReport } from "./PrintReport";
import { profile,type Company } from "./yc";

const headings=["Company","Batch or year","Sector","Location","Stage","Team","Hiring","Missing details"];
export function Comparison({rows}:{rows:Company[]}){
  const {companies,shared,hiring}=compareFacts(rows);
  const summary=hiring+" of "+rows.length+" list hiring · Shared tags: "+shared;
  const text=["Directory snapshot · Check each source before outreach.",summary,
    ...companies.map((fields,i)=>fields.map((field,j)=>headings[j]+": "+field).join("\n")+"\n"+profile(rows[i]))].join("\n\n");
  return <details className="facts">
    <summary>Compare directory facts · No Gemini request</summary>
    <p>{summary}</p>
    <small>Tags show overlap across selected companies. Hiring does not establish budget. The checklist covers team size, website, stage and location.</small>
    <div className="facts-scroll" role="region" aria-label="Selected startup details" tabIndex={0}>
      <table><thead><tr>{headings.map(h=><th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{companies.map(([name,...values],i)=><tr key={rows[i].id}>
          <th scope="row"><a href={profile(rows[i])} target="_blank" rel="noreferrer">{name} ↗<br/><small>{rows[i].investor}</small></a></th>
          {values.map((value,j)=><td key={j}>{value}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
    <PrintReport title="Startup shortlist" text={text}/>
  </details>;
}
