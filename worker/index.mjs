import { analyze } from "./ai.mjs";
import { workspace } from "./workspace.mjs";
import { guard } from "./auth.mjs";
export default {
  async fetch(request,env){
    const blocked=await guard(request,env);
    if(blocked)return blocked;
    const path=new URL(request.url).pathname;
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
