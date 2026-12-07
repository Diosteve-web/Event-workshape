"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, CalendarPlus, Check, MapPin, Pencil, Search, Trash2, UserRound, X } from "lucide-react";
import { api } from "@/lib/api";
import { useAsync, useDebounce } from "@/lib/hooks";
import { eventStatus, formatDateTime, normalizePagination } from "@/lib/format";
import { PAGE_SIZE } from "@/lib/constants";
import PageHeader from "@/components/dashboard/PageHeader";
import Button, { buttonClasses } from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Pagination from "@/components/ui/Pagination";
import { ConfirmDialog } from "@/components/ui/Modal";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/ui/States";
import EventDetailsModal from "./EventDetailsModal";

const CATEGORIES = ["tech", "academic", "social", "sports", "cultural", "religious", "other"];
const STATUS_TABS = [
  ["all", "All"],
  ["pending", "Pending review"],
  ["approved", "Approved"],
  ["draft", "Drafts"],
  ["rejected", "Rejected"],
  ["cancelled", "Cancelled"],
];
const STATUS_META = {
  pending: { label: "Pending review", tone: "amber" },
  approved: { label: "Approved", tone: "green" },
  draft: { label: "Draft", tone: "slate" },
  rejected: { label: "Rejected", tone: "red" },
  cancelled: { label: "Cancelled", tone: "red" },
};

function workflowStatus(event) {
  if (event.isCancelled) return "cancelled";
  return event.approvalStatus || (event.isPublished ? "approved" : "draft");
}

export default function EventsManager({ scope, initialStatus = "all", initialSearch = "" }) {
  const all = scope === "all";
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState(STATUS_TABS.some(([value]) => value === initialStatus) ? initialStatus : "all");
  const [page, setPage] = useState(1);
  const q = useDebounce(search);
  const cat = useDebounce(category);

  const { data, error, loading, reload } = useAsync(
    () => (all
      ? api.get("/admin/events", { search: q, category: cat, status, page, limit: PAGE_SIZE })
      : api.get("/events/mine", { limit: 100 })),
    [scope, q, cat, status, page]
  );
  const [details, setDetails] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [reviewTarget, setReviewTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    setSearch(initialSearch);
    setPage(1);
  }, [initialSearch]);

  let events = data?.data?.events ?? [];
  if (!all) {
    const text = search.trim().toLowerCase();
    events = events.filter((event) => {
      const eventStatusValue = workflowStatus(event);
      return (!text || event.title?.toLowerCase().includes(text))
        && (!category || event.category === category)
        && (status === "all" || eventStatusValue === status);
    });
  }
  const pg = normalizePagination(data?.data?.pagination, page, PAGE_SIZE);
  const creatingUrl = all ? "/organizer/events/new" : "/organizer/events/new";

  async function confirmDelete() {
    setBusy(true);
    setActionError("");
    try {
      await api.del(`/events/${toDelete._id}`);
      setToDelete(null);
      reload();
    } catch (requestError) {
      setActionError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function confirmReview() {
    setBusy(true);
    setActionError("");
    try {
      await api.patch(`/admin/events/${reviewTarget.event._id}/review`, { action: reviewTarget.action });
      setReviewTarget(null);
      reload();
    } catch (requestError) {
      setActionError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  const resetFilters = () => { setSearch(""); setCategory(""); setStatus("all"); setPage(1); };

  return (
    <>
      <PageHeader
        title={all ? "Campus events" : "My events"}
        description={all ? "Explore event activity and review new submissions." : "Create events and follow their progress."}
        actions={<Link href={creatingUrl} className={buttonClasses("primary")}><CalendarPlus className="h-4 w-4" aria-hidden /> Create event</Link>}
      />

      <section className="glass-panel mb-5 p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_190px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <input aria-label="Search events" placeholder="Search events…" value={search}
              onChange={(event) => { setSearch(event.target.value); setPage(1); }}
              className="w-full rounded-xl border border-violet-200 bg-white/80 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-violet-100" />
          </div>
          <select aria-label="Filter by category" value={category}
            onChange={(event) => { setCategory(event.target.value); setPage(1); }}
            className="w-full rounded-xl border border-violet-200 bg-white/80 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-violet-100">
            <option value="">All categories</option>
            {CATEGORIES.map((item) => <option key={item} value={item}>{item[0].toUpperCase() + item.slice(1)}</option>)}
          </select>
        </div>
        <div className="mt-4 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Filter events by review status">
          {STATUS_TABS.map(([value, label]) => (
            <button key={value} type="button" role="tab" aria-selected={status === value}
              onClick={() => { setStatus(value); setPage(1); }}
              className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-bold transition ${status === value ? "bg-primary text-white shadow-sm shadow-violet-300" : "bg-white/70 text-slate-600 hover:bg-violet-100 hover:text-primary"}`}>
              {label}
            </button>
          ))}
        </div>
      </section>

      {loading && !data ? <LoadingBlock label="Loading events…" /> : error ? <ErrorState error={error} onRetry={reload} /> : events.length === 0 ? (
        <EmptyState icon={CalendarDays} title={search || category || status !== "all" ? "No events match these filters" : "No events yet"}
          message={search || category || status !== "all" ? "Try changing the search, category, or status." : "Create an event to get your campus calendar started."}
          action={search || category || status !== "all" ? <Button variant="secondary" onClick={resetFilters}>Clear filters</Button> : <Link href={creatingUrl} className={buttonClasses("primary")}>Create event</Link>} />
      ) : (
        <ul className={`space-y-3 ${loading ? "opacity-60" : ""}`}>
          {events.map((event) => {
            const reviewStatus = workflowStatus(event);
            const statusInfo = STATUS_META[reviewStatus] || eventStatus(event);
            return (
              <li key={event._id} className="glass-panel flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                {event.coverImage
                  ? <img src={event.coverImage} alt="" loading="lazy" className="h-20 w-full rounded-xl object-cover sm:w-28" />
                  : <div className="flex h-20 w-full items-center justify-center rounded-xl bg-gradient-to-br from-violet-100 to-indigo-100 text-primary sm:w-28"><CalendarDays className="h-7 w-7" aria-hidden /></div>}
                <div className="min-w-0 flex-1">
                  <button type="button" onClick={() => setDetails(event._id)} className="text-left text-base font-bold text-slate-900 hover:text-primary">{event.title}</button>
                  <p className="mt-0.5 text-sm text-slate-500">{formatDateTime(event.startTime)}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                    {event.venue?.name && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" aria-hidden />{event.venue.name}</span>}
                    {all && event.organizer?.fullname && <span className="flex items-center gap-1"><UserRound className="h-3.5 w-3.5" aria-hidden />{event.organizer.fullname}</span>}
                    <Badge tone={statusInfo.tone}>{statusInfo.label}</Badge>
                    {event.category && <Badge>{event.category}</Badge>}
                  </div>
                  {reviewStatus === "rejected" && event.reviewNote && <p className="mt-2 text-xs text-red-700">Review note: {event.reviewNote}</p>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {all && reviewStatus === "pending" && (
                    <>
                      <Button size="sm" icon={Check} onClick={() => { setActionError(""); setReviewTarget({ event, action: "approve" }); }}>Approve</Button>
                      <Button size="sm" variant="secondary" icon={X} className="text-red-700" onClick={() => { setActionError(""); setReviewTarget({ event, action: "reject" }); }}>Reject</Button>
                    </>
                  )}
                  <Link href={`/organizer/events/${event._id}/edit`} aria-label={`Edit ${event.title}`} className={buttonClasses("secondary", "sm")}><Pencil className="h-3.5 w-3.5" aria-hidden /> Edit</Link>
                  <Button variant="secondary" size="sm" icon={Trash2} aria-label={`Delete ${event.title}`} className="text-red-600 hover:bg-red-50"
                    onClick={() => { setActionError(""); setToDelete(event); }}>Delete</Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {all && !error && <Pagination page={pg.page} totalPages={pg.totalPages} total={pg.total} onChange={setPage} />}
      <EventDetailsModal id={details} onClose={() => setDetails(null)} />
      <ConfirmDialog open={Boolean(toDelete)} title="Delete this event?" confirmLabel="Delete event" loading={busy} error={actionError}
        message={`“${toDelete?.title ?? ""}” will be permanently removed. This can't be undone.`}
        onConfirm={confirmDelete} onCancel={() => { setToDelete(null); setActionError(""); }} />
      <ConfirmDialog open={Boolean(reviewTarget)} title={reviewTarget?.action === "approve" ? "Approve this event?" : "Reject this event?"}
        confirmLabel={reviewTarget?.action === "approve" ? "Approve and publish" : "Reject event"}
        variant={reviewTarget?.action === "approve" ? "primary" : "danger"} loading={busy} error={actionError}
        message={reviewTarget?.action === "approve"
          ? `“${reviewTarget?.event?.title ?? ""}” will become visible in the campus event directory.`
          : `“${reviewTarget?.event?.title ?? ""}” will be returned to the organizer as rejected.`}
        onConfirm={confirmReview} onCancel={() => { setReviewTarget(null); setActionError(""); }} />
    </>
  );
}
