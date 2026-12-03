// SERVER-ONLY session helpers (HttpOnly cookie on the Next.js origin).
import { cache } from "react";
import { cookies } from "next/headers";
import { COOKIE_NAME, SESSION_MAX_AGE } from "./constants";
import { backendFetch, sanitizeUser } from "./server-api";

export async function getToken() {
  const store = await cookies();
  return store.get(COOKIE_NAME)?.value ?? null;
}

export function sessionCookieOptions(overrides = {}) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production", // Secure only in production
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
    ...overrides,
  };
}

// Validates the cookie against the backend (GET /api/auth/me). Never returns the token.
export const getSession = cache(async () => {
  const token = await getToken();
  if (!token) return { status: "anonymous" };

  const res = await backendFetch("auth/me", { token });
  if (res.status === 401) return { status: "expired" };
  if (!res.ok) return { status: "error", message: res.json?.message };

  const user = sanitizeUser(res.json?.data?.user);
  if (!user?._id || !user?.role) return { status: "error", message: "The API returned an unexpected profile." };
  return { status: "ok", user };
});
