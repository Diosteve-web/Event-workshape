import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import OrganizerOverview from "@/components/dashboard/OrganizerOverview";

export default async function OrganizerPage() {
  const session = await getSession();
  if (session.status === "ok" && session.user.role === "admin") redirect("/admin");
  return <OrganizerOverview />;
}
