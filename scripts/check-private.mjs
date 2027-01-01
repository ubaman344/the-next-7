import { execFileSync } from "node:child_process";

const git = (...args) => execFileSync("git", args, {maxBuffer: 64*1024*1024});
const patterns = [
  /AIza[\w-]{35}/, /(?:gh[pousr]_|github_pat_)[a-zA-Z0-9_]{30,}/,
  /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/,
  /(?:GEMINI_API_KEY|APP_PASSWORD|CLOUDFLARE_API_TOKEN|GOOGLE_API_KEY)["']?\s*[:=]\s*["']?[\w./+=-]{16,}/i,
];
const forbidden = /(^|\/)(?:\.env(?!\.example$)[^/]*|\.dev\.vars[^/]*|\.npmrc|\.netrc|private|secrets|\.angular|node_modules|dist|\.wrangler|.*\.(pem|key|pfx|p12|db|sqlite)|the-next-7-backup.*\.json)(\/|$)/i;
const history = process.argv.includes("--history");
const objects = history
  ? git("rev-list","--objects","--all").toString().trim().split("\n").map(s=>[s.slice(0,40),s.slice(41)])
  : git("ls-files","--stage","-z").toString().split("\0").filter(Boolean).map(s=>[s.split(" ")[1],s.slice(s.indexOf("\t")+1)]);
const candidates = objects.filter(([,name])=>name);
const batch = execFileSync("git",["cat-file","--batch"],{
  input:candidates.map(([id])=>id+"\n").join(""),maxBuffer:128*1024*1024,
});
let offset=0, checked=0;
for (const [,name] of candidates) {
  const end=batch.indexOf(10,offset);
  const [,type,size]=batch.toString("utf8",offset,end).split(" ");
  if(!size) throw Error("Unable to inspect Git object");
  offset=end+1;
  const bytes=batch.subarray(offset,offset+Number(size));
  offset+=Number(size)+1;
  if(type!=="blob")continue;
  checked++;
  if(forbidden.test(name)||patterns.some(re=>re.test(bytes.toString("utf8").replaceAll("crypto.randomUUID()", "generated")))){
    console.error("Review before sharing:",name);
    process.exitCode=1;
  }
}
console.log("Checked",checked,"Git file versions. Matched values are never printed.");
