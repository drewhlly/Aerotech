import { NextResponse } from "next/server";
import { currentEmployer } from "@/lib/employer-session";
import { preparePayroll } from "@/lib/prepare-payroll";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const employerId = await currentEmployer();
  if (!employerId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const month = new URL(request.url).searchParams.get("month") || "";
  const response = await preparePayroll(employerId, month, "preflight");
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export async function POST(request: Request) {
  const employerId = await currentEmployer();
  if (!employerId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  let month: string;
  try {
    const data = await request.json();
    if (typeof data?.month !== "string") throw new Error("Month required");
    month = data.month;
  } catch {
    return NextResponse.json({ error: "Month required" }, { status: 400 });
  }
  return preparePayroll(employerId, month);
}
