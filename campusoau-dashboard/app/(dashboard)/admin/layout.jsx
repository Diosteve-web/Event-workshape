import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { homeFor } from "@/lib/permissions";

// Server-side route guard (second layer). Backend still authorises every API call.
export default async function AdminLayout({ children }) {
  const session = await getSession();
  if (session.status !== "ok") redirect("/login");
  if (session.user.role !== "admin") redirect(homeFor(session.user.role));
  return children;
}
