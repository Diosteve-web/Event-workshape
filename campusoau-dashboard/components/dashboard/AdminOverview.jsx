"use client";
import Link from "next/link";
import { Ban, CalendarDays, ShieldCheck, Users } from "lucide-react";
import { api } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { useAuth } from "@/context/AuthContext";
import { eventStatus, firstName, formatDateTime } from "@/lib/format";
import Badge from "@/components/ui/Badge";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/ui/States";
import StatCard from "./StatCard";
import WelcomeBanner from "./WelcomeBanner";

export default function AdminOverview() {
  const { user } = useAuth();
  const stats = useAsync(() => api.get("/admin/stats"), []);
  const events = useAsync(() => api.get("/events", { from: new Date().toISOString(), limit: 5 }), []);
  const s = stats.data?.data?.stats;
  const upcoming = events.data?.data?.events ?? [];
  const upcomingCount = events.data?.data?.pagination?.total;

  return (
    <>
      <WelcomeBanner name={firstName(user.fullname)} text="Your live overview of campus accounts and published upcoming events." href="/admin/events" label="Review campus events" />
      {stats.loading && !stats.data ? <LoadingBlock label="Loading stats…" /> : stats.error ? <ErrorState error={stats.error} onRetry={stats.reload} /> : (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={Users} label="Campus accounts" value={s?.totalUsers} tone="purple" />
          <StatCard icon={CalendarDays} label="Upcoming published events" value={upcomingCount} tone="blue" />
          <StatCard icon={ShieldCheck} label="Organizers" value={s?.totalOrganizers} tone="green" />
          <StatCard icon={Ban} label="Restricted accounts" value={s?.bannedUsers} tone="orange" />
        </div>
      )}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(260px,.8fr)]">
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.14em] text-indigo-600">Campus calendar</p>
              <h2 className="mt-1 text-lg font-extrabold text-slate-950">Upcoming published events</h2>
            </div>
            <Link href="/admin/events" className="shrink-0 text-sm font-semibold text-indigo-600 hover:underline">View directory</Link>
          </div>
          {events.loading && !events.data ? <LoadingBlock label="Loading live events…" /> : events.error ? <ErrorState error={events.error} onRetry={events.reload} /> : upcoming.length === 0 ? (
            <EmptyState icon={CalendarDays} title="No upcoming events" message="Published events from the backend will appear here." />
          ) : (
            <ul className={`divide-y divide-slate-100 ${events.loading ? "opacity-60" : ""}`}>
              {upcoming.map((event) => {
                const status = eventStatus(event);
                return (
                  <li key={event._id} className="flex items-center justify-between gap-4 py-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><CalendarDays className="h-5 w-5" aria-hidden="true" /></span>
                      <div className="min-w-0">
                        <p className="truncate font-bold text-slate-900">{event.title}</p>
                        <p className="mt-1 truncate text-xs text-slate-500">
                          {formatDateTime(event.startTime)}{event.venue?.name ? ` · ${event.venue.name}` : ""}
                        </p>
                      </div>
                    </div>
                    <Badge tone={status.tone}>{status.label}</Badge>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card sm:p-6">
          <p className="text-xs font-bold uppercase tracking-[.14em] text-indigo-600">Administration</p>
          <h2 className="mt-1 text-lg font-extrabold text-slate-950">Campus controls</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">Manage user access and event records using live CampusOAU data.</p>
          <div className="mt-5 grid gap-2">
            <Link href="/admin/users" className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700">
              User access control <span className="text-indigo-500">→</span>
            </Link>
            <Link href="/admin/venues" className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700">
              Campus venues <span className="text-indigo-500">→</span>
            </Link>
            <Link href="/admin/events" className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700">
              Event directory <span className="text-indigo-500">→</span>
            </Link>
          </div>
          <p className="mt-5 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-400">
            Revenue, bookings, accreditation approvals, and audit history are not exposed by the current Node API, so this dashboard does not display placeholder figures for them.
          </p>
        </section>
      </div>
    </>
  );
}
