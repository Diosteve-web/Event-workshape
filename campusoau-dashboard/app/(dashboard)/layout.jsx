import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { isDashboardRole } from "@/lib/permissions";
import { AuthProvider } from "@/context/AuthContext";
import DashboardShell from "@/components/dashboard/DashboardShell";
import AccessDenied from "@/components/dashboard/AccessDenied";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }) {
  const session = await getSession();
  if (session.status === "anonymous") redirect("/login");
  if (session.status === "expired") redirect("/api/auth/logout");
  if (session.status === "error") throw new Error(session.message || "Couldn't verify your session.");

  // Students never get dashboard children rendered.
  if (!isDashboardRole(session.user.role)) return <AccessDenied />;

  return (
    <AuthProvider user={session.user}>
      <DashboardShell>{children}</DashboardShell>
    </AuthProvider>
  );
}
