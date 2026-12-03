import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  COOKIE_NAME,
  PENDING_ORGANIZER_COOKIE,
  PENDING_SIGNUP_COOKIE,
  ROLES,
} from "@/lib/constants";
import { backendFetch, sanitizeUser } from "@/lib/server-api";
import { sessionCookieOptions } from "@/lib/session";
import { homeFor, isDashboardRole } from "@/lib/permissions";

export const dynamic = "force-dynamic";

const clearPendingCookies = (response) => {
  const options = sessionCookieOptions({ maxAge: 0, path: "/api/auth" });
  response.cookies.set(PENDING_SIGNUP_COOKIE, "", options);
  response.cookies.set(PENDING_ORGANIZER_COOKIE, "", options);
  return response;
};

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, message: "Invalid request." }, { status: 400 });
  }

  const email = String(body?.email ?? "").trim().toLowerCase();
  const code = String(body?.code ?? "").trim();
  const cookieStore = await cookies();
  const pendingToken = cookieStore.get(PENDING_SIGNUP_COOKIE)?.value;
  const encodedProfile = cookieStore.get(PENDING_ORGANIZER_COOKIE)?.value;

  if (!pendingToken || !encodedProfile) {
    return NextResponse.json(
      { success: false, message: "Your signup session expired. Please register again." },
      { status: 401 }
    );
  }

  let organizerProfile;
  try {
    organizerProfile = JSON.parse(Buffer.from(encodedProfile, "base64url").toString("utf8"));
  } catch {
    return NextResponse.json(
      { success: false, message: "Your signup details could not be read. Please register again." },
      { status: 400 }
    );
  }

  const current = await backendFetch("auth/me", { token: pendingToken });
  if (!current.ok) {
    return NextResponse.json(
      { success: false, message: current.json?.message || "Signup session is no longer valid." },
      { status: current.status }
    );
  }

  let user = current.json?.data?.user;
  if (user?.email?.toLowerCase() !== email) {
    return NextResponse.json(
      { success: false, message: "Verify the same email address used to create this account." },
      { status: 400 }
    );
  }

  if (!user?.isVerified) {
    const verification = await backendFetch("auth/verify-email", {
      method: "POST",
      body: { email, code },
    });
    if (!verification.ok) {
      return NextResponse.json(
        { success: false, message: verification.json?.message || "Code verification failed." },
        { status: verification.status }
      );
    }

    const refreshed = await backendFetch("auth/me", { token: pendingToken });
    if (!refreshed.ok) {
      return NextResponse.json(
        { success: false, message: refreshed.json?.message || "Could not load your account." },
        { status: refreshed.status }
      );
    }
    user = refreshed.json?.data?.user;
  }

  if (user?.role === ROLES.STUDENT) {
    const promotion = await backendFetch("auth/become-organizer", {
      method: "POST",
      token: pendingToken,
      body: organizerProfile,
    });
    if (!promotion.ok) {
      return NextResponse.json(
        { success: false, message: promotion.json?.message || "Could not finish organizer setup." },
        { status: promotion.status }
      );
    }
    user = promotion.json?.data?.user;
  }

  if (!user?.role || !isDashboardRole(user.role)) {
    return NextResponse.json(
      {
        success: false,
        message: "This dashboard is for organizers and admins. Student accounts use the CampusOAU mobile app.",
        data: { role: ROLES.STUDENT },
      },
      { status: 403 }
    );
  }

  const response = NextResponse.json({
    success: true,
    message: "Email verified. Your organizer account is ready.",
    data: { user: sanitizeUser(user), home: homeFor(user.role) },
  });
  response.cookies.set(COOKIE_NAME, pendingToken, sessionCookieOptions());
  return clearPendingCookies(response);
}
