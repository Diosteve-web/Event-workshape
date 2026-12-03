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
  const result = await backendFetch("auth/forgot-password", {
    method: "POST",
    body: { email },
  });
  return NextResponse.json(result.json, { status: result.status });
}
