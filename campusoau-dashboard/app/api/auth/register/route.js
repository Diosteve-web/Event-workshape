import { NextResponse } from "next/server";
import {
  PENDING_ORGANIZER_COOKIE,
  PENDING_SIGNUP_COOKIE,
  SESSION_MAX_AGE,
} from "@/lib/constants";
import { backendFetch } from "@/lib/server-api";
import { sessionCookieOptions } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, message: "Invalid request." }, { status: 400 });
  }

  const fullname = String(body?.fullname ?? "").trim();
  const matricNumber = String(body?.matricNumber ?? "").trim();
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");
  const organizationName = String(body?.organizationName ?? "").trim();
  const description = String(body?.description ?? "").trim();

  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return NextResponse.json({ success: false, message: "Enter a valid email address for verification." }, { status: 400 });
  }
  if (organizationName.length < 2 || organizationName.length > 100) {
    return NextResponse.json({ success: false, message: "Organization name must be between 2 and 100 characters." }, { status: 400 });
  }
  if (description.length > 500) {
    return NextResponse.json({ success: false, message: "Organization type is too long." }, { status: 400 });
  }

  const result = await backendFetch("auth/register", {
    method: "POST",
    body: { fullname, matricNumber, email, password },
  });
  if (!result.ok) {
    return NextResponse.json(
      { success: false, message: result.json?.message || "Account creation failed." },
      { status: result.status }
    );
  }

  const pendingToken = result.json?.data?.token;
  if (typeof pendingToken !== "string" || !pendingToken) {
    return NextResponse.json({ success: false, message: "The API returned an unexpected response." }, { status: 502 });
  }

  const response = NextResponse.json(
    { success: true, message: "Check your email for the verification code.", data: { email } },
    { status: 201 }
  );
  const pendingOptions = sessionCookieOptions({ maxAge: SESSION_MAX_AGE, path: "/api/auth" });
  response.cookies.set(PENDING_SIGNUP_COOKIE, pendingToken, pendingOptions);
  response.cookies.set(
    PENDING_ORGANIZER_COOKIE,
    Buffer.from(JSON.stringify({ organizationName, description })).toString("base64url"),
    pendingOptions
  );
  return response;
}
