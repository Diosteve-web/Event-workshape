import { NextResponse } from "next/server";
import { COOKIE_NAME, ROLES } from "@/lib/constants";
import { backendFetch, sanitizeUser } from "@/lib/server-api";
import { sessionCookieOptions } from "@/lib/session";
import { homeFor, isDashboardRole } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, message: "Invalid request." }, { status: 400 });
  }

  const identifier = String(body?.identifier ?? "").trim();
  const password = String(body?.password ?? "");
  if (!identifier || !password) {
    return NextResponse.json(
      {
        success: false,
        message: "Enter your email or matric number and your password.",
        errors: { ...(identifier ? {} : { identifier: "Required" }), ...(password ? {} : { password: "Required" }) },
      },
      { status: 400 }
    );
  }

  const res = await backendFetch("auth/login", { method: "POST", body: { identifier, password } });
  if (!res.ok) {
    return NextResponse.json(
      { success: false, message: res.json?.message || "Sign in failed.", errors: res.json?.errors },
      { status: res.status }
    );
  }

  const { user, token } = res.json?.data ?? {};
  if (!user?.role || !token) {
    return NextResponse.json({ success: false, message: "The API returned an unexpected response." }, { status: 502 });
  }

  // Students belong in the mobile app: never store their token here.
  if (!isDashboardRole(user.role)) {
    return NextResponse.json(
      {
        success: false,
        message: "This dashboard is for organizers and admins. Please use the CampusOAU mobile app.",
        data: { role: ROLES.STUDENT },
      },
      { status: 403 }
    );
  }

  // The token goes ONLY into an HttpOnly cookie. It is never sent to client JS.
  const response = NextResponse.json({
    success: true,
    data: { user: sanitizeUser(user), home: homeFor(user.role) },
  });
  response.cookies.set(COOKIE_NAME, token, sessionCookieOptions());
  return response;
}
