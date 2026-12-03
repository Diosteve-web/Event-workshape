"use client";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import PageHeader from "@/components/dashboard/PageHeader";
import EventForm from "./EventForm";

export default function EventCreate() {
  const router = useRouter();
  const { isAdmin } = useAuth();
  const back = isAdmin ? "/admin/events" : "/organizer/events";
  return (
    <>
      <PageHeader title="Create event" description="Choose an existing venue. You'll be set as the organizer automatically." />
      <EventForm
        submitLabel="Create event"
        onCancel={() => router.push(back)}
        onSubmit={async (payload) => {
          await api.post("/events", payload);
          router.push(back);
          router.refresh();
        }}
      />
    </>
  );
}
