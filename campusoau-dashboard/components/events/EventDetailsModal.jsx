"use client";
import { MapPin, Tag, UserRound, Users } from "lucide-react";
import { api } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { eventStatus, formatDateTime } from "@/lib/format";
import { Modal } from "@/components/ui/Modal";
import Badge from "@/components/ui/Badge";
import { ErrorState, LoadingBlock } from "@/components/ui/States";

function Body({ id }) {
  const { data, error, loading, reload } = useAsync(() => api.get(`/events/${id}`), [id]);
  if (loading) return <LoadingBlock />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  const e = data?.data?.event;
  if (!e) return null;
  const status = eventStatus(e);
  const approvalStatus = e.isCancelled
    ? { label: "Cancelled", tone: "red" }
    : e.approvalStatus === "pending"
      ? { label: "Pending review", tone: "amber" }
      : e.approvalStatus === "rejected"
        ? { label: "Rejected", tone: "red" }
        : e.approvalStatus === "draft" || (!e.approvalStatus && !e.isPublished)
          ? { label: "Draft", tone: "slate" }
          : { label: "Approved", tone: "green" };
  return (
    <div className="space-y-4">
      {e.coverImage && <img src={e.coverImage} alt="" className="h-44 w-full rounded-2xl object-cover" />}
      <div className="flex flex-wrap items-center gap-2"><Badge tone={approvalStatus.tone}>{approvalStatus.label}</Badge>{e.isPublished && <Badge tone={status.tone}>{status.label}</Badge>}{e.category && <Badge tone="slate">{e.category}</Badge>}</div>
      <p className="text-sm leading-relaxed text-slate-600">{e.description}</p>
      <dl className="space-y-2 text-sm text-slate-600">
        <div className="flex gap-2"><dt className="font-semibold text-slate-800">Starts</dt><dd>{formatDateTime(e.startTime)}</dd></div>
        <div className="flex gap-2"><dt className="font-semibold text-slate-800">Ends</dt><dd>{formatDateTime(e.endTime)}</dd></div>
        {e.venue?.name && <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-indigo-600" aria-hidden /><dd>{e.venue.name}</dd></div>}
        {e.organizer?.fullname && <div className="flex items-center gap-2"><UserRound className="h-4 w-4 text-indigo-600" aria-hidden /><dd>{e.organizer.fullname}{e.organizer.email ? ` · ${e.organizer.email}` : ""}</dd></div>}
        {e.capacity != null && <div className="flex items-center gap-2"><Users className="h-4 w-4 text-indigo-600" aria-hidden /><dd>Capacity {e.capacity}</dd></div>}
        {e.tags?.length > 0 && <div className="flex items-center gap-2"><Tag className="h-4 w-4 text-indigo-600" aria-hidden /><dd>{e.tags.join(", ")}</dd></div>}
      </dl>
    </div>
  );
}

export default function EventDetailsModal({ id, onClose }) {
  return <Modal open={Boolean(id)} title="Event details" onClose={onClose} wide>{id && <Body id={id} />}</Modal>;
}
