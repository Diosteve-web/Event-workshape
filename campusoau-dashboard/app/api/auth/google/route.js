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

  const token = typeof body?.token === "string" ? body.token.trim() : "";
  if (!token) {
    return NextResponse.json({ success: false, message: "A Firebase ID token is required." }, { status: 400 });
  }

  const mode = body?.mode ?? "login";
  if (!["login", "organizer-signup"].includes(mode)) {
    return NextResponse.json({ success: false, message: "Unsupported Google sign-in mode." }, { status: 400 });
  }

  const organizationName = String(body?.organizationName ?? "").trim();
  const description = String(body?.description ?? "").trim();
  if (mode === "organizer-signup" && (organizationName.length < 2 || organizationName.length > 100)) {
    return NextResponse.json({ success: false, message: "Organization name must be between 2 and 100 characters." }, { status: 400 });
  }
  if (description.length > 500) {
    return NextResponse.json({ success: false, message: "Organization details are too long." }, { status: 400 });
  }

  const res = await backendFetch("auth/google", { method: "POST", body: { token } });
  if (!res.ok) {
    return NextResponse.json(
      { success: false, message: res.json?.message || "Google sign-in failed.", errors: res.json?.errors },
      { status: res.status }
    );
  }

  let { user, token: sessionToken } = res.json?.data ?? {};
  if (!user?.role || !sessionToken) {
    return NextResponse.json({ success: false, message: "The API returned an unexpected response." }, { status: 502 });
  }

  if (mode === "organizer-signup" && user.role === ROLES.STUDENT) {
    const promotion = await backendFetch("auth/become-organizer", {
      method: "POST",
      token: sessionToken,
      body: {
        organizationName,
        description,
      },
    });
    if (!promotion.ok) {
      return NextResponse.json(
        { success: false, message: promotion.json?.message || "Could not finish organizer setup." },
        { status: promotion.status }
      );
    }
    user = promotion.json?.data?.user;
  }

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

  const response = NextResponse.json({
    success: true,
    data: { user: sanitizeUser(user), home: homeFor(user.role) },
  });
  response.cookies.set(COOKIE_NAME, sessionToken, sessionCookieOptions());
  return response;
}
