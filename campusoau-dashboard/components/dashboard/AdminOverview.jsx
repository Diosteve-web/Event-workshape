"use client";

import Link from "next/link";
import { CalendarDays, Users, UserRound, Sparkles } from "lucide-react";
import { api } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { useAuth } from "@/context/AuthContext";
import { eventStatus, firstName, formatDateTime } from "@/lib/format";
import { buttonClasses } from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/ui/States";
import StatCard from "./StatCard";
import WelcomeBanner from "./WelcomeBanner";
import EventActivityChart from "./EventActivityChart";
import CampusAssistant from "@/components/ai/CampusAssistant";

function EventRows({ events, emptyTitle, emptyText, icon: Icon }) {
  return events.length === 0 ? (
    <EmptyState icon={Icon} title={emptyTitle} message={emptyText} />
  ) : (
    <ul className="divide-y divide-violet-100">
      {events.map((event) => (
        <li key={event._id} className="flex items-center justify-between gap-4 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-primary">
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900">{event.title}</p>
              <p className="mt-0.5 truncate text-xs text-slate-500">
                {formatDateTime(event.startTime)}{event.venue?.name ? ` · ${event.venue.name}` : ""}
              </p>
            </div>
          </div>
          <Badge tone={event.approvalStatus === "pending" ? "amber" : eventStatus(event).tone}>
            {event.approvalStatus === "pending" ? "Pending review" : eventStatus(event).label}
          </Badge>
        </li>
      ))}
    </ul>
  );
}

export default function AdminOverview() {
  const { user } = useAuth();
  const stats = useAsync(() => api.get("/admin/stats"), []);
  const events = useAsync(() => api.get("/events", { from: new Date().toISOString(), limit: 5 }), []);
  const pending = useAsync(() => api.get("/admin/events", { status: "pending", limit: 5 }), []);
  const s = stats.data?.data?.stats;
  const upcoming = events.data?.data?.events ?? [];
  const pendingEvents = pending.data?.data?.events ?? [];

  return (
    <>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div>
          <WelcomeBanner
            name={firstName(user.fullname)}
            text="Discover what’s happening across campus and help organizers bring their next idea to life."
            href="/admin/events"
            label="Explore Events"
          />
          {stats.loading && !stats.data ? <LoadingBlock label="Loading your campus overview…" /> : stats.error ? (
            <ErrorState error={stats.error} onRetry={stats.reload} />
          ) : (
            <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <StatCard icon={CalendarDays} label="Total Events" value={s?.totalEvents} tone="purple" />
              <StatCard icon={Users} label="Total Users" value={s?.totalUsers} tone="blue" />
              <StatCard icon={UserRound} label="Organizers" value={s?.totalOrganizers} tone="green" />
            </div>
          )}
        </div>
        <CampusAssistant />
      </div>

      <div className="mt-1 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(240px,.6fr)]">
          <EventActivityChart data={s?.monthlyEvents ?? []} />
          <section className="glass-panel p-5">
            <p className="text-xs font-bold uppercase tracking-[.14em] text-primary">Quick actions</p>
            <h2 className="mt-1 text-lg font-extrabold text-[#110d24]">Get things done</h2>
            <div className="mt-4 grid gap-2">
              <Link href="/organizer/events/new" className="flex items-center justify-between rounded-xl border border-violet-100 bg-violet-50/60 px-4 py-3 text-sm font-semibold text-slate-700 hover:border-violet-200 hover:bg-violet-100">
                Create Event <span className="text-primary" aria-hidden="true">→</span>
              </Link>
              <Link href="/admin/organizers" className="flex items-center justify-between rounded-xl border border-violet-100 bg-violet-50/60 px-4 py-3 text-sm font-semibold text-slate-700 hover:border-violet-200 hover:bg-violet-100">
                Manage Organizers <span className="text-primary" aria-hidden="true">→</span>
              </Link>
              <Link href="/admin/events" className="flex items-center justify-between rounded-xl border border-violet-100 bg-violet-50/60 px-4 py-3 text-sm font-semibold text-slate-700 hover:border-violet-200 hover:bg-violet-100">
                View Events <span className="text-primary" aria-hidden="true">→</span>
              </Link>
            </div>
          </section>
        </div>

        <div className="space-y-5">
          <section className="glass-panel p-5">
            <div className="mb-3 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[.14em] text-primary">Coming up</p>
                <h2 className="mt-1 text-base font-extrabold text-[#110d24]">Upcoming events</h2>
              </div>
              <Link href="/admin/events" className="text-xs font-semibold text-primary hover:underline">View all</Link>
            </div>
            {events.loading && !events.data ? <LoadingBlock label="Loading events…" /> : events.error ? (
              <ErrorState error={events.error} onRetry={events.reload} />
            ) : <EventRows events={upcoming.slice(0, 4)} emptyTitle="No upcoming events" emptyText="Published campus events will appear here." icon={CalendarDays} />}
          </section>
          <section className="glass-panel p-5">
            <div className="mb-3 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[.14em] text-primary">Needs review</p>
                <h2 className="mt-1 text-base font-extrabold text-[#110d24]">Pending submissions</h2>
              </div>
              <Link href="/admin/events?status=pending" className="text-xs font-semibold text-primary hover:underline">Review</Link>
            </div>
            {pending.loading && !pending.data ? <LoadingBlock label="Loading review queue…" /> : pending.error ? (
              <ErrorState error={pending.error} onRetry={pending.reload} />
            ) : <EventRows events={pendingEvents.slice(0, 3)} emptyTitle="You’re all caught up" emptyText="New submissions will show here." icon={Sparkles} />}
          </section>
        </div>
      </div>
    </>
  );
}
