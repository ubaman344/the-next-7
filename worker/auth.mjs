const encode = s=>new TextEncoder().encode(s);
async function sign(secret,text){
  const key=await crypto.subtle.importKey("raw",encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  return btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign("HMAC",key,encode(text)))));
}
function same(a,b){
  if(a.length!==b.length)return false;
  let diff=0;
  for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);
  return diff===0;
}
function login(message,status=401){
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Sign in · The Next 7</title><style>
  body{margin:0;display:grid;place-items:center;min-height:100dvh;background:#003e1f;color:#003e1f;font:16px system-ui}
  main{width:min(78vw,340px);padding:1.75rem;background:#f4fbf9;border-radius:20px}
  h1{font:bold 40px Georgia;margin:0}input,button{width:100%;box-sizing:border-box;font:inherit;padding:12px;border:1px solid #80cea3;border-radius:10px;margin-top:10px}
  button{color:white;background:#025915;cursor:pointer}</style><main><h1>The Next 7</h1>
  <p>${message}</p><form method="post" action="/api/login"><label>Password<input type="password" autocomplete="current-password" required name="password"></label><button>Sign in →</button></form></main></html>`,{status,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Frame-Options":"DENY"}});
}
function redirect(value,age){
  return new Response(null,{status:303,headers:{Location:"/","Cache-Control":"no-store",
    "Set-Cookie":"__Host-tn7="+value+"; Path=/; Max-Age="+age+"; Secure; HttpOnly; SameSite=Lax"}});
}
export async function guard(request,env){
  const url=new URL(request.url), secret=env.APP_PASSWORD;
  if(!secret || secret.length<24)return login("Locked. Configure APP_PASSWORD in Cloudflare.",503);
  if(!["GET","HEAD"].includes(request.method) && request.headers.get("Origin")!==url.origin)
    return new Response("Origin rejected",{status:403});
  if(request.method==="POST" && url.pathname==="/api/logout")return redirect("",0);
  if(request.method==="POST" && url.pathname==="/api/login"){
    if(!request.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded") || Number(request.headers.get("content-length"))>4096)return login("Invalid form.");
    const password=new URLSearchParams(await request.text()).get("password")||"";
    if(!same(await sign(secret,"check:"+password),await sign(secret,"check:"+secret)))return login("Incorrect password.");
    const exp=String(Math.floor(Date.now()/1000)+43200);
    return redirect(exp+"."+await sign(secret,exp),43200);
  }
  const cookie=request.headers.get("Cookie")?.match(/(?:^|;\s*)__Host-tn7=(\d+)\.([^;]+)/);
  if(cookie && Number(cookie[1])>Date.now()/1000 && same(cookie[2],await sign(secret,cookie[1])))return null;
  return url.pathname.startsWith("/api/") ? new Response("Sign in again",{status:401}) : login("Aman’s private research workspace");
}
