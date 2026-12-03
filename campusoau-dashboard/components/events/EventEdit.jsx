"use client";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { useAuth } from "@/context/AuthContext";
import PageHeader from "@/components/dashboard/PageHeader";
import { ErrorState, LoadingBlock } from "@/components/ui/States";
import EventForm from "./EventForm";

export default function EventEdit({ id }) {
  const router = useRouter();
  const { isAdmin } = useAuth();
  const back = isAdmin ? "/admin/events" : "/organizer/events";
  const { data, error, loading, reload } = useAsync(() => api.get(`/events/${id}`), [id]);

  if (loading && !data) return <LoadingBlock label="Loading event…" />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  const event = data?.data?.event;

  return (
    <>
      <PageHeader title="Edit event" description={event?.title} />
      <EventForm
        initial={event}
        submitLabel="Save changes"
        onCancel={() => router.push(back)}
        onSubmit={async (payload) => {
          // A 403 here (not your event) comes from the backend and is shown inline.
          await api.patch(`/events/${id}`, payload);
          router.push(back);
          router.refresh();
        }}
      />
    </>
  );
}
