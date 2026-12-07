import EventsManager from "@/components/events/EventsManager";

export default async function AdminEventsPage({ searchParams }) {
  const params = await searchParams;
  return <EventsManager
    scope="all"
    initialStatus={params?.status || "all"}
    initialSearch={params?.search || ""}
  />;
}
