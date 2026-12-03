import { NextResponse } from "next/server";
import { COOKIE_NAME, PROXY_ALLOWLIST } from "@/lib/constants";
import { backendFetch } from "@/lib/server-api";
import { getToken, sessionCookieOptions } from "@/lib/session";

export const dynamic = "force-dynamic";

// Backend-for-frontend proxy. The browser calls /api/backend/<path>; we attach the
// Bearer token from the HttpOnly cookie and forward to <BACKEND_API_URL>/api/<path>.
// Authorization is decided by the backend (401/403 pass straight through).
async function handler(request, { params }) {
  const { path = [] } = await params;
  if (path.some((s) => !s || s === "." || s === "..")) {
    return NextResponse.json({ success: false, message: "Bad request." }, { status: 400 });
  }

  const joined = path.map(encodeURIComponent).join("/");
  if (!PROXY_ALLOWLIST.some((rx) => rx.test(joined))) {
    return NextResponse.json({ success: false, message: "Not found." }, { status: 404 });
  }

  let body;
  if (request.method !== "GET" && request.method !== "DELETE") {
    try {
      body = await request.json();
    } catch {
      body = undefined;
    }
  }

  const token = await getToken(); // never taken from the request's Authorization header
  const res = await backendFetch(joined, {
    method: request.method,
    token,
    body,
    query: request.nextUrl.searchParams,
  });

  if (res.status === 204) return new NextResponse(null, { status: 204 });

  const response = NextResponse.json(res.json, { status: res.status });
  if (res.status === 401 && token) response.cookies.set(COOKIE_NAME, "", sessionCookieOptions({ maxAge: 0 }));
  return response;
}

export { handler as GET, handler as POST, handler as PATCH, handler as DELETE };
