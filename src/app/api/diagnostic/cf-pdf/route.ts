// Diagnostic branch only; never accepts customer data or triggers an integration.
import { timingSafeEqual } from "node:crypto";
import { fullTextPDF, textPDF } from "@/lib/simple-pdf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(req:Request) {
  const expected = Buffer.from(process.env.STAGING_CLOUDFLARE_PDF_TEST_TOKEN || "");
  const supplied = Buffer.from(req.headers.get("authorization")?.replace(/^Bearer /,"") || "");
  const noStore = {"Cache-Control":"private, no-store"};
  if(!expected.length || expected.length !== supplied.length || !timingSafeEqual(expected,supplied)) {
    return new Response("Unauthorized",{status:401,headers:noStore});
  }
  const variant = new URL(req.url).searchParams.get("variant");
  const lines = [
    "Staging fixture only — not an invoice",
    "Gross payroll: ₦120,000.00",
    "Unicode font verification: José, Ń, À",
  ];
  if (variant === "unicode-fallback") lines.push("Greek fallback: Δοκιμή");
  if (variant === "multipage") lines.push(...Array.from({length:100},(_,i)=>"Payroll row "+(i+1)+" — ₦10,000.00, José Ń À; "+"Wrap verification ".repeat(12)));
  const renderer = variant === "baseline" ? fullTextPDF : textPDF;
  const bytes = await renderer("Cloudflare synthetic payroll verification",lines);
  return new Response(Uint8Array.from(bytes),{headers:{...noStore,"Content-Type":"application/pdf","Content-Disposition":"attachment; filename=aerotech-test-only.pdf"}});
}
