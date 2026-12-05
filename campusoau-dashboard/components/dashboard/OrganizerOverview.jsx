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
import CampusAssistant from "@/components/ai/CampusAssistant";

export default function OrganizerOverview() {
  const { user } = useAuth();
  const { data, error, loading, reload } = useAsync(() => api.get("/events/mine", { limit: 100 }), []);
  const events = data?.data?.events ?? [];
  const isPending = (event) => event.approvalStatus === "pending";
  const isPublished = (event) => event.isPublished && event.approvalStatus !== "rejected";
  const upcoming = events.filter((event) => isPublished(event) && eventStatus(event).label !== "Ended");
  const pending = events.filter(isPending).length;
  const ended = events.filter((event) => isPublished(event) && eventStatus(event).label === "Ended").length;
  const next = [...upcoming].sort((a, b) => new Date(a.startTime) - new Date(b.startTime)).slice(0, 5);

  return (
    <>
      <WelcomeBanner name={firstName(user.fullname)} text="Share what your organization is planning and keep track of what’s coming up on campus." href="/organizer/events/new" label="Create event" />
      {loading && !data ? <LoadingBlock /> : error ? <ErrorState error={error} onRetry={reload} /> : (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(340px,.8fr)]">
          <div>
            <div className="mb-5 grid gap-4 sm:grid-cols-3">
              <StatCard icon={CalendarDays} label="Total events" value={events.length} tone="blue" />
              <StatCard icon={CalendarClock} label="Pending review" value={pending} tone="purple" />
              <StatCard icon={CalendarCheck} label="Upcoming or live" value={upcoming.length} tone="green" />
            </div>
            <section className="glass-panel p-5 sm:p-6">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-bold text-slate-900">Your next events</h2>
                <Link href="/organizer/events" className="text-sm font-semibold text-primary hover:underline">View all</Link>
              </div>
              {next.length === 0 ? (
                <EmptyState icon={CalendarPlus} title="Nothing scheduled" message="Published events will appear here." action={<Link href="/organizer/events/new" className={buttonClasses("primary")}>Create event</Link>} />
              ) : (
                <ul className="divide-y divide-violet-100">
                  {next.map((event) => (
                    <li key={event._id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0"><p className="truncate font-semibold text-slate-900">{event.title}</p><p className="text-sm text-slate-500">{formatDateTime(event.startTime)}</p></div>
                      <Badge tone={eventStatus(event).tone}>{eventStatus(event).label}</Badge>
                    </li>
                  ))}
                </ul>
              )}
              {ended > 0 && <p className="mt-3 text-xs text-slate-500">{ended} past {ended === 1 ? "event" : "events"} in your directory.</p>}
            </section>
          </div>
          <CampusAssistant />
        </div>
      )}
    </>
  );
}
