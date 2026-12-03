import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
const font=readFileSync("assets/fonts/DejaVuSans.ttf");
const license=readFileSync("assets/fonts/LICENSE.txt","utf8");
if(font.length<50000 || font.length>1000000 || font.readUInt32BE(0)!==0x00010000 || !/permission/i.test(license)) throw Error("unexpected bundled font");
const hash=createHash("sha256").update(font).digest("hex");
writeFileSync("src/lib/cf-diagnostic-font.generated.ts", "// Generated for isolated Cloudflare diagnostic; source: assets/fonts/DejaVuSans.ttf; SHA-256 "+hash+"\nexport default "+JSON.stringify(font.toString("base64"))+";\n");
console.log("Packed existing licensed Unicode font:",font.length,"bytes, SHA-256",hash);
