"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  CalendarDays, CalendarPlus, LayoutDashboard, LogOut, MapPin, UserRound, Users, X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { NAV, ROLE_LABELS } from "@/lib/constants";
import CampusLogo from "@/components/brand/CampusLogo";

const ICONS = {
  dashboard: LayoutDashboard, events: CalendarDays, create: CalendarPlus, organizers: UserRound, users: Users,
  venues: MapPin,
};

function useIsActive() {
  const pathname = usePathname();
  const sp = useSearchParams();
  return (item) => {
    if (!item.href) return false;
    const [path, query] = item.href.split("?");
    if (path === "/admin/users") {
      if (!pathname.startsWith("/admin/users")) return false;
      const want = query ? new URLSearchParams(query).get("role") : null;
      return want ? sp.get("role") === want : sp.get("role") !== "organizer";
    }
    if (path === "/admin" || path === "/organizer") return pathname === path;
    if (path === "/organizer/events") return pathname === path || (pathname.startsWith(`${path}/`) && !pathname.startsWith(`${path}/new`));
    return pathname === path || pathname.startsWith(`${path}/`);
  };
}

export default function Sidebar({ open, onClose }) {
  const { role, logout } = useAuth();
  const isActive = useIsActive();
  const items = NAV[role] ?? [];

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-navy-950/50 lg:hidden" onClick={onClose} aria-hidden />}
      <aside
        aria-label="Main navigation"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-white/60 bg-white/65 text-slate-600 shadow-[0_8px_32px_rgba(109,40,217,0.06)] backdrop-blur-2xl transition-transform duration-200 lg:static lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center justify-between px-5 py-6">
          <div className="min-w-0"><CampusLogo size={40} /><p className="ml-[52px] mt-1 text-[10px] font-semibold uppercase tracking-[.15em] text-violet-500">Campus workspace</p></div>
          <button onClick={onClose} aria-label="Close menu" className="rounded-lg p-1.5 text-slate-400 hover:bg-violet-50 lg:hidden"><X className="h-5 w-5" /></button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3">
          {items.map((item) => {
            const Icon = ICONS[item.icon] ?? LayoutDashboard;
            const active = isActive(item);
            return (
              <Link key={item.label} href={item.href} onClick={onClose} aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${active ? "bg-primary text-white shadow-lg shadow-violet-300/50" : "hover:bg-violet-50 hover:text-primary"}`}>
                <Icon className="h-[18px] w-[18px]" aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 p-3">
          <div className="flex items-center gap-3 rounded-xl border border-violet-100 bg-white/70 px-3 py-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-primary"><UserRound className="h-4 w-4" aria-hidden /></span>
            <div className="leading-tight">
              <p className="text-sm font-bold text-slate-900">{ROLE_LABELS[role]}</p>
              <p className="text-xs text-slate-500">{role === "admin" ? "Campus team" : "Your organization"}</p>
            </div>
          </div>
          <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-violet-50 hover:text-primary">
            <LogOut className="h-[18px] w-[18px]" aria-hidden /> Logout
          </button>
        </div>
      </aside>
    </>
  );
}
