import { portfolio } from "./portfolio.mjs";
import { analyze } from "./ai.mjs";
import { workspace } from "./workspace.mjs";
import { guard } from "./auth.mjs";
export default {
  async fetch(request,env){
    const url=new URL(request.url);
    const path=url.pathname;
    const privateMode=env.PRIVATE_MODE==="true";
    if(privateMode){
      const blocked=await guard(request,env);
      if(blocked)return blocked;
    }else{
      if(path==="/api/workspace")return new Response("Private sync disabled",{status:403});
      if(path==="/api/analyze" && request.headers.get("Origin")!==url.origin)
        return new Response("Origin rejected",{status:403});
    }
    if(path.startsWith("/api/portfolio/")){
      const result=await portfolio(request).catch(()=>new Response(null,{status:502}));
      const key=path.split("/").pop();
      if(result.status!==502 || !["antler","a16z","techstars"].includes(key))return result;
      try{
        const asset=await env.ASSETS.fetch(new URL("/portfolios/"+key+".json",url).href);
        if(!asset.ok)return result;
        const {asOf,rows}=await asset.json();
        if(!asOf || !Array.isArray(rows) || !rows.length)return result;
        return Response.json(rows,{headers:{"X-Portfolio-Date":asOf,"Cache-Control":"public, max-age=600"}});
      }catch{return result;}
    }
    if(path==="/api/mode")return Response.json({privateMode},{headers:{"Cache-Control":"no-store"}});
    if(path==="/api/analyze")return analyze(request,env);
    if(path==="/api/workspace")return workspace(request,env.DB);
    if(path.startsWith("/api/"))return new Response("Unknown API",{status:404});
    const asset=await env.ASSETS.fetch(request);
    const response=new Response(asset.body,asset);
    response.headers.set("Cache-Control","private, no-store");
    response.headers.set("X-Frame-Options","DENY");
    return response;
  }
};
