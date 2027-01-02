import {portfolioRows} from "../worker/portfolio.mjs";
import {writeFile,mkdir} from "node:fs/promises";
const dir=new URL("../public/portfolios/",import.meta.url);
await mkdir(dir,{recursive:true});
const urls={antler:"https://www.antler.co/portfolio",a16z:"https://a16z.com/portfolio/",techstars:"https://www.techstars.com/portfolio"};
await Promise.all(Object.entries(urls).map(async ([key,url])=>{
  const response=await fetch(url,{signal:AbortSignal.timeout(45000)});
  if(!response.ok)throw Error(key+" returned "+response.status);
  const rows=portfolioRows(key,await response.text());
  const data={asOf:new Date().toISOString().slice(0,10),rows};
  await writeFile(new URL(key+".json",dir),JSON.stringify(data)+"\n");
  console.log(key,rows.length);
}));
