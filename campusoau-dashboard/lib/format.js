export function formatDateTime(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
}

export function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

const pad = (n) => String(n).padStart(2, "0");
// ISO -> value for <input type="datetime-local"> (local time)
export function toLocalInput(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function eventStatus(event) {
  const now = Date.now();
  const start = new Date(event.startTime).getTime();
  const end = new Date(event.endTime).getTime();
  if (now < start) return { label: "Upcoming", tone: "indigo" };
  if (now <= end) return { label: "Live now", tone: "green" };
  return { label: "Ended", tone: "slate" };
}

export const idOf = (v) => (v && typeof v === "object" ? v._id : v);
export const firstName = (name) => (name ? String(name).trim().split(/\s+/)[0] : "there");
export const initials = (name) =>
  String(name || "?").trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "?";

// The ban flag name isn't in the contract; accept either common spelling.
export const isBanned = (user) => Boolean(user?.banned ?? user?.isBanned);

// Venue coordinates may be flat fields or GeoJSON; read whichever the API returns.
export function getCoords(venue) {
  if (!venue) return null;
  if (venue.latitude != null && venue.longitude != null) return { latitude: venue.latitude, longitude: venue.longitude };
  const loc = venue.location;
  if (Array.isArray(loc?.coordinates)) return { latitude: loc.coordinates[1], longitude: loc.coordinates[0] };
  if (loc?.latitude != null) return { latitude: loc.latitude, longitude: loc.longitude };
  return null;
}

// Turns the backend `errors` payload (array or object) into { fieldName: message }.
export function fieldErrors(errors) {
  const out = {};
  if (!errors) return out;
  const put = (key, msg) => {
    if (!key || !msg) return;
    const k = String(key).split(".").pop();
    if (!out[k]) out[k] = String(msg);
  };
  if (Array.isArray(errors)) {
    errors.forEach((e) => {
      if (!e || typeof e === "string") return;
      put(e.field ?? (Array.isArray(e.path) ? e.path.join(".") : e.path) ?? e.param, e.message ?? e.msg);
    });
  } else if (typeof errors === "object") {
    Object.entries(errors).forEach(([k, v]) =>
      put(k, Array.isArray(v) ? v[0] : v && typeof v === "object" ? v.message : v)
    );
  }
  return out;
}

export function normalizePagination(p, page, limit) {
  const total = p?.total ?? p?.totalDocs ?? p?.totalItems ?? null;
  const totalPages = p?.totalPages ?? p?.pages ?? (total != null ? Math.max(1, Math.ceil(total / (p?.limit ?? limit))) : page);
  return { page: p?.page ?? p?.currentPage ?? page, totalPages: Math.max(1, totalPages), total };
}
