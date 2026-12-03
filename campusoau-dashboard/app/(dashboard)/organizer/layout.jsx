import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

// Organizers use these pages; admins may too (event create/edit forms are shared,
// and the backend lets admins write events). Students are stopped by the parent layout.
export default async function OrganizerLayout({ children }) {
  const session = await getSession();
  if (session.status !== "ok") redirect("/login");
  if (!["organizer", "admin"].includes(session.user.role)) redirect("/login");
  return children;
}
