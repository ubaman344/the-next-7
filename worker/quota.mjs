export async function reserve(db,request,now=Date.now()){
  if(!db)throw Error("Missing DB");
  const day=Math.floor(now/86400000);
  const minute=Math.floor(now/60000);
  const ip=request.headers.get("CF-Connecting-IP") || "local";
  const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(day+":"+ip));
  const visitor=btoa(String.fromCharCode(...new Uint8Array(bytes)));
  await db.prepare("CREATE TABLE IF NOT EXISTS ai_usage (day INTEGER, minute INTEGER, visitor TEXT)").run();
  await db.prepare("DELETE FROM ai_usage WHERE day < ?").bind(day).run();
  const result=await db.prepare(`
    INSERT INTO ai_usage(day,minute,visitor)
    SELECT ?,?,? WHERE
      (SELECT count(*) FROM ai_usage WHERE day=?) < 30 AND
      (SELECT count(*) FROM ai_usage WHERE minute=?) < 3 AND
      (SELECT count(*) FROM ai_usage WHERE day=? AND visitor=?) < 5
  `)
    .bind(day,minute,visitor,day,minute,day,visitor).run();
  return result.meta.changes===1;
}
