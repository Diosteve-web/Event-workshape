import { NextResponse } from "next/server";
import { COOKIE_NAME } from "@/lib/constants";

// Cheap first gate: no cookie -> login. Real validation happens server-side in
// the dashboard layout (GET /api/auth/me) and, above all, in the backend.
export function middleware(request) {
  if (!request.cookies.get(COOKIE_NAME)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*", "/organizer/:path*"] };
