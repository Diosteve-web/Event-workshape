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
      <WelcomeBanner
        name={firstName(user.fullname)}
        text="Discover what’s happening across campus and help organizers bring their next idea to life."
        href="/admin/events"
        label="Explore events"
      />

      {stats.loading && !stats.data ? <LoadingBlock label="Loading your campus overview…" /> : stats.error ? (
        <ErrorState error={stats.error} onRetry={stats.reload} />
      ) : (
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <StatCard icon={CalendarDays} label="Total events" value={s?.totalEvents} tone="purple" />
          <StatCard icon={Users} label="Campus accounts" value={s?.totalUsers} tone="blue" />
          <StatCard icon={UserRound} label="Organizers" value={s?.totalOrganizers} tone="green" />
        </div>
      )}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(340px,.85fr)]">
        <div className="space-y-5">
          <EventActivityChart data={s?.monthlyEvents ?? []} />
          <section className="glass-panel p-5 sm:p-6">
            <div className="mb-3 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[.14em] text-primary">Coming up</p>
                <h2 className="mt-1 text-lg font-extrabold text-[#110d24]">Upcoming events</h2>
              </div>
              <Link href="/admin/events" className="text-sm font-semibold text-primary hover:underline">View all</Link>
            </div>
            {events.loading && !events.data ? <LoadingBlock label="Loading events…" /> : events.error ? (
              <ErrorState error={events.error} onRetry={events.reload} />
            ) : <EventRows events={upcoming} emptyTitle="No upcoming events" emptyText="Published campus events will appear here." icon={CalendarDays} />}
          </section>
          <section className="glass-panel p-5 sm:p-6">
            <div className="mb-3 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[.14em] text-primary">Needs attention</p>
                <h2 className="mt-1 text-lg font-extrabold text-[#110d24]">Events awaiting review</h2>
              </div>
              <Link href="/admin/events?status=pending" className="text-sm font-semibold text-primary hover:underline">Review all</Link>
            </div>
            {pending.loading && !pending.data ? <LoadingBlock label="Loading review queue…" /> : pending.error ? (
              <ErrorState error={pending.error} onRetry={pending.reload} />
            ) : <EventRows events={pendingEvents} emptyTitle="You’re all caught up" emptyText="New organizer submissions will show here." icon={Sparkles} />}
          </section>
        </div>

        <div className="space-y-5">
          <CampusAssistant />
          <section className="glass-panel p-5">
            <h2 className="font-extrabold text-[#110d24]">Quick links</h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
              <Link href="/organizer/events/new" className={buttonClasses("secondary", "md", "justify-between")}>Create an event <span aria-hidden="true">→</span></Link>
              <Link href="/admin/organizers" className={buttonClasses("secondary", "md", "justify-between")}>Manage organizers <span aria-hidden="true">→</span></Link>
              <Link href="/admin/venues" className={buttonClasses("secondary", "md", "justify-between")}>Explore venues <span aria-hidden="true">→</span></Link>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
