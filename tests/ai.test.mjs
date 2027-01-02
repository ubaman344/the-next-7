import test from "node:test";
import assert from "node:assert/strict";
import { analyze } from "../worker/ai.mjs";
const request=(task="brief")=>new Request("https://example.org",{method:"POST",body:JSON.stringify({task,company:{name:"Test",email:"PRIVATE"}})});
const env={PRIVATE_MODE:"true",GEMINI_API_KEY:"fake"};
test("only expected inputs reach provider",async()=>{
  const res=await analyze(request(),env,async(url,init)=>{
    assert.ok(!url.includes("fake"));
    assert.ok(!init.body.includes("PRIVATE"));
    return Response.json({candidates:[{content:{parts:[{text:"example"}]}}]});
  });
  assert.equal((await res.json()).text,"example");
});
test("configuration, task and quota errors",async()=>{
  assert.equal((await analyze(request(),{})).status,503);
  assert.equal((await analyze(request("bad"),env)).status,400);
  assert.equal((await analyze(request(),env,async()=>new Response(null,{status:429}))).status,429);
});
test("founder brief requires evidence",async()=>assert.equal((await analyze(request("founder"),env)).status,400));
test("GTM request includes experiment criteria and limits public context",async()=>{
  const req = new Request("https://example.org",{method:"POST",body:JSON.stringify({task:"gtm",company:{name:"Example"},evidence:"x".repeat(4010)})});
  let payload;
  await analyze(req,env,async(url,init)=>{payload=JSON.parse(init.body);return Response.json({});});
  assert.match(payload.systemInstruction.parts[0].text,/stop condition/);
  assert.equal(JSON.parse(payload.contents[0].parts[0].text).evidence.length,4000);
});
test("no proposal without evidence",async()=>assert.equal((await analyze(request("proposal"),env)).status,400));
test("batch comparison caps selections and excludes internal fields",async()=>{
  const batch=n=>new Request("https://example.org",{method:"POST",body:JSON.stringify({task:"compare",company:{name:"A"},selection:Array(n).fill({name:"A",notes:"private"})})});
  assert.equal((await analyze(batch(6),env)).status,400);
  let body;
  await analyze(batch(5),env,async(url,init)=>{body=init.body;return Response.json({});});
  assert.equal(JSON.parse(JSON.parse(body).contents[0].parts[0].text).length,5);
  assert.ok(!body.includes("private"));
});
test("competitor request retains focal company and filters selected details",async()=>{
  const make=selection=>new Request("https://example.org",{method:"POST",body:JSON.stringify({task:"competitors",company:{name:"Focus"},selection})});
  assert.equal((await analyze(make([]),env)).status,400);
  const result=await analyze(make([{name:"Peer",notes:"PRIVATE"}]),env,async(_,init)=>{
    const data=JSON.parse(JSON.parse(init.body).contents[0].parts[0].text);
    assert.equal(data.name,"Focus");
    assert.equal(data.selection[0].name,"Peer");
    assert.ok(!init.body.includes("PRIVATE"));
    return Response.json({candidates:[{content:{parts:[{text:"ok"}]}}]});
  });
  assert.equal(result.status,200);
});
test("batch analysis does not pass missing team size as zero",async()=>{
  const req=new Request("https://example.org",{method:"POST",body:JSON.stringify({
    task:"compare",company:{name:"A"},selection:[{name:"A",size:0},{name:"B",size:7}]
  })});
  const result=await analyze(req,env,async(_,init)=>{
    const rows=JSON.parse(JSON.parse(init.body).contents[0].parts[0].text);
    assert.deepEqual(rows.map(row=>row.size),["Not reported","7"]);
    return Response.json({candidates:[{content:{parts:[{text:"ok"}]}}]});
  });
  assert.equal(result.status,200);
});
test("founder lookup sends only a YC URL and fails closed on wrong source",async()=>{
  const req=()=>new Request("https://example.org",{method:"POST",body:JSON.stringify({task:"team",company:{name:"Acme",slug:"acme"},evidence:"PRIVATE"})});
  const query=slug=>analyze(req(),env,async(_,init)=>{
    assert.ok(!init.body.includes("PRIVATE"));
    assert.ok(init.body.includes("https://www.ycombinator.com/companies/acme"));
    return Response.json({candidates:[{content:{parts:[{text:"Founder"}]},urlContextMetadata:{urlMetadata:[{
      retrievedUrl:"https://www.ycombinator.com/companies/"+slug,urlRetrievalStatus:"URL_RETRIEVAL_STATUS_SUCCESS"
    }]}}]});
  });
  assert.equal((await query("wrong")).status,422);
  assert.match((await (await query("acme")).json()).text,/YC profile:/);
});
test("proposal preserves selected evidence only and rejects truncated plans",async()=>{
  const make=evidence=>new Request("https://example.org",{method:"POST",body:JSON.stringify({
    company:{name:"Acme",founders:["OTHER"]},task:"proposal",evidence
  })});
  for(const input of ["","x".repeat(4001)])assert.equal((await analyze(make(input),env)).status,400);
  const res=await analyze(make("Sender: Lee\n[F1] Jo"),env,async(_,init)=>{
    assert.ok(!init.body.includes("OTHER"));
    assert.ok(init.body.includes("Sender: Lee") && init.body.includes("[F1] Jo"));
    return Response.json({candidates:[{content:{parts:[{text:"draft"}]}}]});
  });
  assert.equal(res.status,200);
});
test("outreach requires a reviewed proposal before spending quota",async()=>{
  assert.equal((await analyze(request("messages"),env)).status,400);
});
test("outreach sends the reviewed proposal without private notes",async()=>{
  const req=new Request("https://example.org",{method:"POST",body:JSON.stringify({company:{name:"Demo",notes:"PRIVATE"},task:"messages",evidence:"Sender: Aman"})});
  const result=await analyze(req,env,async(_,init)=>{
    assert.ok(init.body.includes("Sender: Aman") && !init.body.includes("PRIVATE"));
    return Response.json({candidates:[{content:{parts:[{text:"draft"}]}}]});
  });
  assert.equal(result.status,200);
});
test("comparison excludes hiring data and accepts only predefined growth focuses",async()=>{
  for(const evidence of ["Activation","PRIVATE"]){
    const req=new Request("https://example.org",{method:"POST",body:JSON.stringify({
      task:"compare",company:{name:"Demo"},selection:[{name:"Demo",hiring:true}],evidence
    })});
    const result=await analyze(req,env,async(_,init)=>{
      const body=JSON.parse(init.body);
      const [item]=JSON.parse(body.contents[0].parts[0].text);
      assert.ok(!("hiring" in item));
      assert.ok(!init.body.includes("PRIVATE"));
      assert.ok(init.body.includes("Growth focus: "+(evidence==="Activation"?evidence:"General GTM")));
      return Response.json({candidates:[{content:{parts:[{text:"example"}]}}]});
    });
    assert.equal(result.status,200);
  }
});
