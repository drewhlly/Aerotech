import assert from "node:assert/strict";
import { mkdirSync, appendFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const host = "http://127.0.0.1:4312";
const out = ".cloudflare/output/v1/workers/default/assets";
const folder = "__aerotech_diag_public__";
const wanted = ["content-security-policy","permissions-policy","referrer-policy","strict-transport-security","x-content-type-options","x-frame-options"];
const routes = [
  {path:"/pricing", filename:"pricing.html", marker:/Basic/, mode:/Payroll|Professional/},
  {path:"/auth/login?role=employer", filename:"employer-login.html", marker:/Sign In/i, mode:/\/api\/auth\/login\/employer/},
];
mkdirSync(join(out,folder),{recursive:true});
for(const spec of routes) {
  // No headers/cookies from a browser, only unconfigured localhost diagnostic.
  const response = await fetch(host+spec.path,{redirect:"manual",signal:AbortSignal.timeout(20000)});
  const body = await response.text();
  assert.equal(response.status,200,spec.path);
  assert.match(response.headers.get("content-type")??"",/^text\/html\b/i,spec.path);
  assert.equal(response.headers.has("set-cookie"),false,"Unsafe session-bearing snapshot");
  assert.match(body,spec.marker,spec.path); assert.match(body,spec.mode,spec.path);
  assert.ok(!/localhost:4312|127\.0\.0\.1:4312|fixture@example\.invalid/i.test(body),"Local or fixture data in snapshot");
  assert.match(body,/\/_next\/static\//,"File has no build-specific hydration references");
  const headers = wanted.map(key=>{
    const value=response.headers.get(key);
    assert.ok(value&&!/[\r\n]/.test(value), "missing/invalid header "+key);
    return "  "+key+": "+value;
  });
  writeFileSync(join(out,folder,spec.filename),body);
  appendFileSync(join(out,"_headers"),"\n/"+folder+"/"+spec.filename+"\n"+headers.join("\n")+"\n  Cache-Control: private, no-store\n");
  console.log("Captured safe anonymous HTML: "+spec.path+" "+Buffer.byteLength(body)+" bytes");
}
