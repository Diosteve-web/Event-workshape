import { NextResponse } from "next/server";
import { COOKIE_NAME } from "@/lib/constants";
import { backendFetch, sanitizeUser } from "@/lib/server-api";
import { getToken, sessionCookieOptions } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const token = await getToken();
  if (!token) return NextResponse.json({ success: false, message: "Not signed in." }, { status: 401 });

  const res = await backendFetch("auth/me", { token });
  if (!res.ok) {
    const response = NextResponse.json(res.json, { status: res.status });
    if (res.status === 401) response.cookies.set(COOKIE_NAME, "", sessionCookieOptions({ maxAge: 0 }));
    return response;
  }
  return NextResponse.json({ success: true, data: { user: sanitizeUser(res.json?.data?.user) } });
}
