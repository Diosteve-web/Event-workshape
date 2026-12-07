export const COOKIE_NAME = "campusoau_token";
export const PENDING_SIGNUP_COOKIE = "campusoau_pending_signup";
export const PENDING_ORGANIZER_COOKIE = "campusoau_pending_organizer";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // seconds; keep <= backend JWT lifetime
export const PAGE_SIZE = 10;

export const ROLES = Object.freeze({ STUDENT: "student", ORGANIZER: "organizer", ADMIN: "admin" });
export const ROLE_LABELS = { student: "Student", organizer: "Organizer", admin: "Super Admin" };

// The BFF proxy forwards ONLY these backend paths (relative to /api/).
// Anything else is rejected before it reaches the backend.
export const PROXY_ALLOWLIST = [
  /^auth\/(me|logout)$/,
  /^events(\/[^/]+)?$/,
  /^ai\/(search|describe|rag|draft-event|digest|health)$/,
  /^admin\/stats$/,
  /^admin\/events(\/[^/]+\/review)?$/,
  /^admin\/users(\/[^/]+(\/(role|ban|verify))?)?$/,
  /^venues(\/(search-places|confirm-place|reverse-geocode|[^/]+))?$/,
  /^uploads\/(signature|delete-image)$/,
  /^navigation\/(map-overview|route|route-to-venue|paths)$/,
  /^notifications(\/(read-all|[^/]+\/read))?$/,
];

export const NAV = {
  admin: [
    { label: "Dashboard", href: "/admin", icon: "dashboard" },
    { label: "Events", href: "/admin/events", icon: "events" },
    { label: "Create Event", href: "/organizer/events/new", icon: "create" },
    { label: "Organizers", href: "/admin/organizers", icon: "organizers" },
    { label: "Users", href: "/admin/users", icon: "users" },
    { label: "Venues", href: "/admin/venues", icon: "venues" },
  ],
  organizer: [
    { label: "Dashboard", href: "/organizer", icon: "dashboard" },
    { label: "Create Event", href: "/organizer/events/new", icon: "create" },
    { label: "My Events", href: "/organizer/events", icon: "events" },
  ],
};
