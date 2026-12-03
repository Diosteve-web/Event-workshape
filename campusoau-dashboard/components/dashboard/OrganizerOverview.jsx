"use client";
import Link from "next/link";
import { CalendarCheck, CalendarClock, CalendarDays, CalendarPlus } from "lucide-react";
import { api } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { useAuth } from "@/context/AuthContext";
import { eventStatus, firstName, formatDateTime } from "@/lib/format";
import { buttonClasses } from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/ui/States";
import StatCard from "./StatCard";
import WelcomeBanner from "./WelcomeBanner";

export default function OrganizerOverview() {
  const { user } = useAuth();
  const { data, error, loading, reload } = useAsync(() => api.get("/events/mine"), []);
  const events = data?.data?.events ?? [];
  const upcoming = events.filter((e) => eventStatus(e).label !== "Ended");
  const ended = events.length - upcoming.length;
  const next = [...upcoming].sort((a, b) => new Date(a.startTime) - new Date(b.startTime)).slice(0, 5);

  return (
    <>
      <WelcomeBanner name={firstName(user.fullname)} text="Create events, keep them up to date and see what's coming up on campus." href="/organizer/events/new" label="Create event" />
      {loading && !data ? <LoadingBlock /> : error ? <ErrorState error={error} onRetry={reload} /> : (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <StatCard icon={CalendarDays} label="Total events" value={events.length} tone="blue" />
            <StatCard icon={CalendarClock} label="Upcoming or live" value={upcoming.length} tone="purple" />
            <StatCard icon={CalendarCheck} label="Ended" value={ended} tone="green" />
          </div>
          <section className="rounded-2xl bg-white p-5 shadow-card">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-bold text-slate-900">Your next events</h2>
              <Link href="/organizer/events" className="text-sm font-semibold text-indigo-600 hover:underline">View all</Link>
            </div>
            {next.length === 0 ? (
              <EmptyState icon={CalendarPlus} title="Nothing scheduled" message="Events you create will show up here." action={<Link href="/organizer/events/new" className={buttonClasses("primary")}>Create event</Link>} />
            ) : (
              <ul className="divide-y divide-slate-100">
                {next.map((e) => (
                  <li key={e._id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0"><p className="truncate font-semibold text-slate-900">{e.title}</p><p className="text-sm text-slate-500">{formatDateTime(e.startTime)}</p></div>
                    <Badge tone={eventStatus(e).tone}>{eventStatus(e).label}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </>
  );
}
