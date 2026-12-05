"use client";
import { ShieldAlert, Smartphone } from "lucide-react";
import Button from "@/components/ui/Button";
import { authApi } from "@/lib/api";

export default function AccessDenied() {
  async function logout() {
    try { await authApi.logout(); } catch {}
    window.location.assign("/login");
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#1e1046] to-[#6d28d9] p-6">
      <div className="max-w-md rounded-3xl border border-white/80 bg-white/90 p-8 text-center shadow-2xl backdrop-blur-xl">
        <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600"><ShieldAlert className="h-7 w-7" aria-hidden /></span>
        <h1 className="text-xl font-extrabold text-slate-900">This dashboard isn't for students</h1>
        <p className="mt-2 text-sm text-slate-500">Organizer and admin tools live here. Browse events, tickets and the campus map in the CampusOAU mobile app instead.</p>
        <div className="mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-indigo-600"><Smartphone className="h-4 w-4" aria-hidden /> Open the OAU Events app</div>
        <Button className="mt-6 w-full" variant="secondary" onClick={logout}>Sign out</Button>
      </div>
    </div>
  );
}
