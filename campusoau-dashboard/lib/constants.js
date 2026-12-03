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
  /^admin\/stats$/,
  /^admin\/users(\/[^/]+(\/(role|ban))?)?$/,
  /^venues(\/[^/]+)?$/,
];

// Items with `soon: true` have NO backend endpoint yet, so they are shown disabled.
export const NAV = {
  admin: [
    { label: "Dashboard", href: "/admin", icon: "dashboard" },
    { label: "Events", href: "/admin/events", icon: "events" },
    { label: "Organizers", href: "/admin/users?role=organizer", icon: "organizers" },
    { label: "Users", href: "/admin/users", icon: "users" },
    { label: "Accreditation", icon: "accreditation", soon: true },
    { label: "Bookings", icon: "bookings", soon: true },
    { label: "Payments", icon: "payments", soon: true },
    { label: "Venues", href: "/admin/venues", icon: "venues" },
    { label: "Settings", icon: "settings", soon: true },
  ],
  organizer: [
    { label: "Dashboard", href: "/organizer", icon: "dashboard" },
    { label: "Create Event", href: "/organizer/events/new", icon: "create" },
    { label: "My Events", href: "/organizer/events", icon: "events" },
    { label: "Attendees", icon: "users", soon: true },
    { label: "Accreditation", icon: "accreditation", soon: true },
    { label: "Analytics", icon: "analytics", soon: true },
    { label: "Settings", icon: "settings", soon: true },
  ],
};
