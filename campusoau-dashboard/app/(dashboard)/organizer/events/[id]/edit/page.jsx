import EventEdit from "@/components/events/EventEdit";
export default async function EditEventPage({ params }) {
  const { id } = await params;
  return <EventEdit id={id} />;
}
