// SERVER-ONLY. Used by route handlers and server components.
// BACKEND_API_URL is never exposed to the browser. Tokens are never logged.
const BASE = (process.env.BACKEND_API_URL || "http://localhost:5001").replace(/\/+$/, "");

export async function backendFetch(path, { method = "GET", token, body, query } = {}) {
  const url = new URL(`${BASE}/api/${String(path).replace(/^\/+/, "")}`);
  if (query instanceof URLSearchParams) {
    query.forEach((v, k) => url.searchParams.append(k, v));
  } else if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
    }
  }

  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const res = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
    const text = await res.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }
    return {
      status: res.status,
      ok: res.ok,
      json: json ?? { success: res.ok, message: res.ok ? undefined : `The API returned ${res.status}.` },
    };
  } catch {
    return {
      status: 502,
      ok: false,
      json: { success: false, message: "Can't reach the CampusOAU API. Check that the backend is running." },
    };
  }
}

// Defence in depth: the backend should never send these, but never forward them if it does.
export function sanitizeUser(user) {
  if (!user || typeof user !== "object") return user;
  const { password, fcmTokens, ...safe } = user;
  return safe;
}
