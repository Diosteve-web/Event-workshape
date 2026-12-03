import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { homeFor } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export default async function Home() {
  const session = await getSession();
  if (session.status === "ok") redirect(homeFor(session.user.role));
  if (session.status === "expired") redirect("/api/auth/logout");
  redirect("/login");
}
