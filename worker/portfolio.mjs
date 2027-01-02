const sources={
  antler:["Antler","https://www.antler.co/portfolio"],
  a16z:["Andreessen Horowitz (a16z)","https://a16z.com/portfolio/"],
  techstars:["Techstars","https://www.techstars.com/portfolio"]
};
function decode(value=""){
  return value.replace(/&quot;/g,'"').replace(/&#0?39;|&apos;|&#x27;/gi,"'").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">");
}
function website(raw){
  try{
    const url=new URL(raw);
    if(!/^https?:$/.test(url.protocol)||url.username||url.password||!url.hostname.includes("."))return "";
    return url.origin+"/";
  }catch{return "";}
}
function identity(key){
  let hash=0;
  for(const c of key)hash=(hash*131+c.codePointAt(0))%35184372088831;
  return -1-hash;
}
export function portfolioRows(key,html){
  const [investor,source]=sources[key];
  const rows=new Map();
  function add(ref,name,link,year,sector="",city="",stage="",status=""){
    if(!name||!ref)return;
    const id=identity(key+":"+ref);
    const site=website(link);
    const tags=String(sector||"").split("|").map(s=>s.trim()).filter(Boolean);
    const period=/^(19|20)\d{2}$/.test(year)?year:"Undated";
    rows.set(id,{id,slug:key+id,investor,source,name:String(name).trim(),site,domain:site?new URL(site).hostname.replace(/^www\./,""):"",
      period,industry:tags[0]||"Unspecified",tags,city,stage:stage||"",status:status||"Unknown",size:0,
      description:[...tags,stage].filter(Boolean).join(" · ")||investor+" portfolio"});
  }
  if(key==="a16z"){
    const data=html.match(/data-companies="([^"]+)"/)?.[1];
    for(const c of JSON.parse(decode(data||"[]"))){
      add(c.id,c.name,c.external_url||c.url,String(c.initial_a16z_date_funded||"").slice(0,4),c.verticals,"","",c.status);
    }
  }else if(key==="antler"){
    for(const [,attrs,content] of html.matchAll(/<article ([^>]*data-ph-capture-attribute-company="[^>]+)>([\s\S]*?)<\/article>/g)){
      const a=Object.fromEntries([...attrs.matchAll(/([\w-]+)="([^"]*)"/g)].map(([,k,v])=>[k,decode(v)]));
      add(a["data-ph-capture-attribute-company_id"],a["data-ph-capture-attribute-company"],content.match(/class="company_visual" href="([^"]+)"/)?.[1],
        a["data-filter-year"],a["data-filter-sectors"],a["data-filter-country"],a["data-filter-lastround"]);
    }
  }else{
    for(const part of html.split(/<p class="[^"]*MuiTypography-h5[^"]*">/).slice(1)){
      const name=decode(part.split("<")[0]);
      const url=website(part.match(/href="([^"]+)"[^>]*aria-label="Website"/)?.[1]);
      if(url)add(url,name,url,part.match(/MuiTypography-caption[^>]*>(\d{4})</)?.[1]);
    }
  }
  if(!rows.size)throw Error("Portfolio format unavailable");
  return [...rows.values()];
}

export async function portfolio(req,send=fetch,cache=globalThis.caches?.default){
  const url=new URL(req.url);
  const key=url.pathname.slice("/api/portfolio/".length);
  if(req.method!=="GET"||!Object.hasOwn(sources,key))return new Response("Unknown portfolio",{status:404});
  url.search="";
  const hit=await cache?.match(url.href);
  if(hit)return hit;
  try{
    const res=await send(sources[key][1],{signal:AbortSignal.timeout(5500),redirect:"follow"});
    if(!res.ok || (res.url && new URL(res.url).hostname.replace(/^www\./,"")!==new URL(sources[key][1]).hostname.replace(/^www\./,"")))throw Error();
    const response=Response.json(portfolioRows(key,await res.text()),{headers:{"Cache-Control":"public, max-age=21600"}});
    try{await cache?.put(url.href,response.clone());}catch{/* A cache miss should not hide usable results. */}
    return response;
  }catch{return Response.json({error:"Portfolio unavailable"},{status:502});}
}
