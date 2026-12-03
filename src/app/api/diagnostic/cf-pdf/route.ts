// Diagnostic branch only; never accepts customer data or triggers an integration.
import { timingSafeEqual } from "node:crypto";
import { textPDF } from "@/lib/simple-pdf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(req:Request) {
  const expected = Buffer.from(process.env.STAGING_CLOUDFLARE_PDF_TEST_TOKEN || "");
  const supplied = Buffer.from(req.headers.get("authorization")?.replace(/^Bearer /,"") || "");
  const noStore = {"Cache-Control":"private, no-store"};
  if(!expected.length || expected.length !== supplied.length || !timingSafeEqual(expected,supplied)) {
    return new Response("Unauthorized",{status:401,headers:noStore});
  }
  const bytes = await textPDF("Cloudflare synthetic payroll verification",[
    "Staging fixture only — not an invoice",
    "Gross payroll: ₦120,000.00",
    "Unicode font verification: José, Ń, À"
  ]);
  return new Response(Uint8Array.from(bytes),{headers:{...noStore,"Content-Type":"application/pdf","Content-Disposition":"attachment; filename=aerotech-test-only.pdf"}});
}
