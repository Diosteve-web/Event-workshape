import { NextResponse } from "next/server";
import { backendFetch } from "@/lib/server-api";

export const dynamic = "force-dynamic";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, message: "Invalid request." }, { status: 400 });
  }

  const email = String(body?.email ?? "").trim().toLowerCase();
  const code = String(body?.code ?? "").trim();
  const password = body?.password === undefined ? undefined : String(body.password);
  const result = await backendFetch("auth/reset-password", {
    method: "POST",
    body: { email, code, password },
  });
  return NextResponse.json(result.json, { status: result.status });
}
