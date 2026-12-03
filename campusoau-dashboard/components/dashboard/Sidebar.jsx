"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  BarChart3, CalendarDays, CalendarPlus, ClipboardCheck, CreditCard, Crown, GraduationCap,
  LayoutDashboard, LogOut, MapPin, Settings, Ticket, UserCog, Users, X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { NAV, ROLE_LABELS } from "@/lib/constants";

const ICONS = {
  dashboard: LayoutDashboard, events: CalendarDays, create: CalendarPlus, organizers: UserCog, users: Users,
  accreditation: ClipboardCheck, bookings: Ticket, payments: CreditCard, venues: MapPin, settings: Settings, analytics: BarChart3,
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
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-navy-900 text-slate-300 transition-transform duration-200 lg:static lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center justify-between px-5 py-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-400 text-navy-900"><GraduationCap className="h-6 w-6" aria-hidden /></span>
            <div className="leading-tight">
              <p className="text-base font-extrabold text-white">CampusOAU</p>
              <p className="text-xs text-slate-400">Event Accreditation</p>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close menu" className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 lg:hidden"><X className="h-5 w-5" /></button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3">
          {items.map((item) => {
            const Icon = ICONS[item.icon] ?? LayoutDashboard;
            if (item.soon) {
              return (
                <span key={item.label} aria-disabled="true" title="Needs a backend endpoint that doesn't exist yet"
                  className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-500">
                  <Icon className="h-[18px] w-[18px]" aria-hidden />
                  {item.label}
                  <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-slate-400">Soon</span>
                </span>
              );
            }
            const active = isActive(item);
            return (
              <Link key={item.label} href={item.href} onClick={onClose} aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${active ? "bg-indigo-600 text-white shadow-lg shadow-indigo-900/40" : "hover:bg-white/10 hover:text-white"}`}>
                <Icon className="h-[18px] w-[18px]" aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 p-3">
          <div className="flex items-center gap-3 rounded-xl bg-white/10 px-3 py-3">
            <Crown className="h-5 w-5 text-gold-400" aria-hidden />
            <div className="leading-tight">
              <p className="text-sm font-bold text-white">{ROLE_LABELS[role]}</p>
              <p className="text-xs text-slate-400">{role === "admin" ? "Full access" : "Own events"}</p>
            </div>
          </div>
          <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-white/10 hover:text-white">
            <LogOut className="h-[18px] w-[18px]" aria-hidden /> Logout
          </button>
        </div>
      </aside>
    </>
  );
}
