import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { PENDING_SIGNUP_COOKIE, SESSION_MAX_AGE } from "@/lib/constants";
import { sessionCookieOptions } from "@/lib/session";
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
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return NextResponse.json({ success: false, message: "Enter a valid email address." }, { status: 400 });
  }

  const cookieStore = await cookies();
  const pendingToken = cookieStore.get(PENDING_SIGNUP_COOKIE)?.value;
  if (!pendingToken) {
    return NextResponse.json(
      { success: false, message: "Your signup session expired. Please register again." },
      { status: 401 }
    );
  }

  const session = await backendFetch("auth/me", { token: pendingToken });
  if (!session.ok || session.json?.data?.user?.email?.toLowerCase() !== email) {
    return NextResponse.json(
      { success: false, message: "Use the email address from your pending signup." },
      { status: 403 }
    );
  }

  const result = await backendFetch("auth/send-verification", {
    method: "POST",
    body: { email },
  });

  const response = NextResponse.json(result.json, { status: result.status });
  if (result.ok && pendingToken) {
    response.cookies.set(
      PENDING_SIGNUP_COOKIE,
      pendingToken,
      sessionCookieOptions({ maxAge: SESSION_MAX_AGE, path: "/api/auth" })
    );
  }
  return response;
}
