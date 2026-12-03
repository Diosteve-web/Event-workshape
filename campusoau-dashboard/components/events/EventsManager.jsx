"use client";
import { useState } from "react";
import Link from "next/link";
import { CalendarDays, CalendarPlus, MapPin, Pencil, Search, Trash2, UserRound } from "lucide-react";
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

// scope "mine": GET /events/mine (organizer's own). scope "all": GET /events (admin, paginated).
export default function EventsManager({ scope }) {
  const all = scope === "all";
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const q = useDebounce(search);
  const cat = useDebounce(category);

  const { data, error, loading, reload } = useAsync(
    () => (all ? api.get("/events", { search: q, category: cat, page, limit: PAGE_SIZE }) : api.get("/events/mine")),
    [scope, q, cat, page]
  );

  const [details, setDetails] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  let events = data?.data?.events ?? [];
  if (!all) {
    const s = search.trim().toLowerCase(), c = category.trim().toLowerCase();
    events = events.filter((e) => (!s || e.title?.toLowerCase().includes(s)) && (!c || e.category?.toLowerCase().includes(c)));
  }
  const pg = normalizePagination(data?.data?.pagination, page, PAGE_SIZE);

  async function confirmDelete() {
    setDeleting(true); setDeleteError("");
    try {
      await api.del(`/events/${toDelete._id}`);
      setToDelete(null);
      reload();
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <PageHeader
        title={all ? "All events" : "My events"}
        description={all ? "Every event on the platform." : "Events you organize."}
        actions={<Link href="/organizer/events/new" className={buttonClasses("primary")}><CalendarPlus className="h-4 w-4" aria-hidden /> Create event</Link>}
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_220px]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <input aria-label="Search events" placeholder="Search events…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm" />
        </div>
        <input aria-label="Filter by category" placeholder="Category" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm" />
      </div>

      {loading && !data ? <LoadingBlock label="Loading events…" /> : error ? <ErrorState error={error} onRetry={reload} /> : events.length === 0 ? (
        <EmptyState icon={CalendarDays} title={search || category ? "No events match your filters" : "No events yet"}
          message={search || category ? "Try a different search." : "Create the first event to see it here."}
          action={!search && !category && <Link href="/organizer/events/new" className={buttonClasses("primary")}>Create event</Link>} />
      ) : (
        <ul className={`space-y-3 ${loading ? "opacity-60" : ""}`}>
          {events.map((e) => {
            const status = eventStatus(e);
            return (
              <li key={e._id} className="flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-card sm:flex-row sm:items-center">
                {e.coverImage ? <img src={e.coverImage} alt="" loading="lazy" className="h-20 w-full rounded-xl object-cover sm:w-28" />
                  : <div className="flex h-20 w-full items-center justify-center rounded-xl bg-gradient-to-br from-indigo-100 to-indigo-200 text-indigo-500 sm:w-28"><CalendarDays className="h-7 w-7" aria-hidden /></div>}
                <div className="min-w-0 flex-1">
                  <button onClick={() => setDetails(e._id)} className="text-left text-base font-bold text-slate-900 hover:text-indigo-600">{e.title}</button>
                  <p className="mt-0.5 text-sm text-slate-500">{formatDateTime(e.startTime)}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                    {e.venue?.name && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" aria-hidden />{e.venue.name}</span>}
                    {all && e.organizer?.fullname && <span className="flex items-center gap-1"><UserRound className="h-3.5 w-3.5" aria-hidden />{e.organizer.fullname}</span>}
                    <Badge tone={status.tone}>{status.label}</Badge>
                    {e.category && <Badge>{e.category}</Badge>}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link href={`/organizer/events/${e._id}/edit`} aria-label={`Edit ${e.title}`} className={buttonClasses("secondary", "sm")}><Pencil className="h-3.5 w-3.5" aria-hidden /> Edit</Link>
                  <Button variant="secondary" size="sm" icon={Trash2} aria-label={`Delete ${e.title}`} className="text-red-600 hover:bg-red-50" onClick={() => { setDeleteError(""); setToDelete(e); }}>Delete</Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {all && !error && <Pagination page={pg.page} totalPages={pg.totalPages} total={pg.total} onChange={setPage} />}

      <EventDetailsModal id={details} onClose={() => setDetails(null)} />
      <ConfirmDialog open={Boolean(toDelete)} title="Delete this event?" confirmLabel="Delete event" loading={deleting} error={deleteError}
        message={`“${toDelete?.title ?? ""}” will be permanently removed. This can't be undone.`}
        onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
    </>
  );
}
