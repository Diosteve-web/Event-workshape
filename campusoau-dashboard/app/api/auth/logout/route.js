import { NextResponse } from "next/server";
import { COOKIE_NAME } from "@/lib/constants";
import { backendFetch } from "@/lib/server-api";
import { getToken, sessionCookieOptions } from "@/lib/session";

export const dynamic = "force-dynamic";

const clear = (response) => {
  response.cookies.set(COOKIE_NAME, "", sessionCookieOptions({ maxAge: 0 }));
  return response;
};

// POST: user-initiated sign out. Tells the backend (best effort), then clears the cookie.
export async function POST() {
  const token = await getToken();
  if (token) await backendFetch("auth/logout", { method: "POST", token });
  return clear(NextResponse.json({ success: true, message: "Signed out." }));
}

// GET: used when a session is rejected (401). Clears the cookie and returns to login.
export async function GET(request) {
  return clear(NextResponse.redirect(new URL("/login?expired=1", request.url)));
}
