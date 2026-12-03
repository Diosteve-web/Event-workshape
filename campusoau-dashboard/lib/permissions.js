import { ROLES } from "./constants";

// UI-level helpers only. They shape navigation; the backend is the authority
// and answers 401/403 whenever a request isn't allowed.
export const DASHBOARD_ROLES = [ROLES.ORGANIZER, ROLES.ADMIN];

// Students have no home: the dashboard layout renders an access-denied screen for them.
export const ROLE_HOME = { admin: "/admin", organizer: "/organizer", student: "/organizer" };

export const isDashboardRole = (role) => DASHBOARD_ROLES.includes(role);
export const homeFor = (role) => ROLE_HOME[role] ?? "/login";
export const isAdmin = (role) => role === ROLES.ADMIN;

export function canModifyEvent(user, event) {
  if (!user || !event) return false;
  if (user.role === ROLES.ADMIN) return true;
  const owner = typeof event.organizer === "object" ? event.organizer?._id : event.organizer;
  return user.role === ROLES.ORGANIZER && owner === user._id;
}
