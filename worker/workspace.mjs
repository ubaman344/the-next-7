const reply=(data,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store"}});
export async function workspace(req,db){
  if(!db)return reply({error:"D1 binding DB missing"},503);
  try{
    await db.prepare("CREATE TABLE IF NOT EXISTS workspace (id INTEGER PRIMARY KEY, version INTEGER, payload TEXT)").run();
    if(req.method==="GET"){
      const row=await db.prepare("SELECT version,payload FROM workspace WHERE id=1").first();
      return reply(row ? {version:row.version,records:JSON.parse(row.payload)} : {version:0,records:{}});
    }
    if(req.method!=="PUT")return reply({},405);
    if(Number(req.headers.get("content-length"))>1500000)return reply({},413);
    const {version,records}=await req.json();
    if(!Number.isSafeInteger(version)||!records||Array.isArray(records)||typeof records!=="object"||
      !Object.entries(records).every(([k,v])=>/^tn7:(saved|notes:-?\d+)$/.test(k)&&typeof v==="string"))
      return reply({},400);
    const data=JSON.stringify(records);
    if(new TextEncoder().encode(data).length>1500000)return reply({},413);
    const result=version===0
      ? await db.prepare("INSERT OR IGNORE INTO workspace VALUES (1,1,?)").bind(data).run()
      : await db.prepare("UPDATE workspace SET version=version+1,payload=? WHERE id=1 AND version=?").bind(data,version).run();
    return result.meta.changes ? reply({version:version+1}) : reply({},409);
  }catch{return reply({error:"Workspace unavailable"},503);}
}
