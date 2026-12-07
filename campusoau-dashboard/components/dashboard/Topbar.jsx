"use client";

import { useState } from "react";
import { Bell, LogOut, Menu } from "lucide-react";
import { api } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { useAuth } from "@/context/AuthContext";
import { ROLE_LABELS } from "@/lib/constants";
import Avatar from "@/components/ui/Avatar";

export default function Topbar({ onMenu }) {
  const { user, role, logout } = useAuth();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [actionError, setActionError] = useState("");
  const notifications = useAsync(() => api.get("/notifications"), []);
  const items = notifications.data?.data?.notifications ?? [];
  const unreadCount = notifications.data?.data?.unreadCount ?? 0;

  async function markAllRead() {
    setActionError("");
    try {
      await api.patch("/notifications/read-all", {});
      notifications.reload();
    } catch (error) {
      setActionError(error.message);
    }
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-white/70 bg-white/65 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <button onClick={onMenu} aria-label="Open menu" className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"><Menu className="h-5 w-5" /></button>
      <p className="hidden text-sm font-semibold text-violet-700 lg:block">CampusOAU Dashboard <span className="font-normal text-slate-500">· {ROLE_LABELS[role]}</span></p>
      <div className="flex items-center gap-3">
        <div className="relative">
          <button
            type="button"
            onClick={() => setNotificationsOpen((open) => !open)}
            aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
            aria-expanded={notificationsOpen}
            className="relative rounded-xl p-2 text-slate-500 hover:bg-violet-50 hover:text-primary"
          >
            <Bell className="h-5 w-5" aria-hidden />
            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>
          {notificationsOpen && (
            <section className="absolute right-0 top-12 z-30 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-xl" aria-label="Notifications">
              <div className="flex items-center justify-between border-b border-violet-100 px-4 py-3">
                <h2 className="text-sm font-bold text-slate-900">Notifications</h2>
                <button
                  type="button"
                  onClick={markAllRead}
                  disabled={!unreadCount}
                  className="text-xs font-semibold text-violet-700 hover:underline disabled:text-slate-400 disabled:no-underline"
                >
                  Mark all read
                </button>
              </div>
              {notifications.error ? (
                <p role="alert" className="p-4 text-sm text-red-600">{notifications.error.message}</p>
              ) : notifications.loading && !notifications.data ? (
                <p className="p-4 text-sm text-slate-500">Loading notifications…</p>
              ) : items.length === 0 ? (
                <p className="p-4 text-sm text-slate-500">You’re all caught up.</p>
              ) : (
                <ul className="max-h-80 divide-y divide-violet-50 overflow-y-auto">
                  {items.map((item) => (
                    <li key={item._id} className={`px-4 py-3 ${item.isRead ? "bg-white" : "bg-violet-50/60"}`}>
                      <p className="text-sm font-semibold text-slate-800">{item.title || "Campus update"}</p>
                      {item.body && <p className="mt-1 text-xs leading-5 text-slate-600">{item.body}</p>}
                    </li>
                  ))}
                </ul>
              )}
              {actionError && <p role="alert" className="border-t border-red-100 px-4 py-2 text-xs text-red-600">{actionError}</p>}
            </section>
          )}
        </div>
        <div className="hidden text-right leading-tight sm:block">
          <p className="text-sm font-bold text-slate-900">{user.fullname}</p>
          <p className="text-xs font-semibold text-primary">{ROLE_LABELS[role]}</p>
        </div>
        <Avatar name={user.fullname} />
        <button onClick={logout} aria-label="Log out" title="Log out" className="rounded-lg p-2 text-slate-500 hover:bg-violet-50 hover:text-primary"><LogOut className="h-5 w-5" /></button>
      </div>
    </header>
  );
}
