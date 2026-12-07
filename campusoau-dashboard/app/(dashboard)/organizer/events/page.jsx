import EventsManager from "@/components/events/EventsManager";

export default async function OrganizerEventsPage({ searchParams }) {
  const params = await searchParams;
  return <EventsManager scope="mine" initialSearch={params?.search || ""} />;
}
