"use client";
import { useState } from "react";
import { api } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { fieldErrors, idOf, toLocalInput } from "@/lib/format";
import Button from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { Alert, Spinner } from "@/components/ui/States";

const empty = { title: "", description: "", venue: "", startTime: "", endTime: "", category: "", capacity: "", coverImage: "", tags: "" };

function fromEvent(e) {
  return {
    title: e.title ?? "", description: e.description ?? "", venue: idOf(e.venue) ?? "",
    startTime: toLocalInput(e.startTime), endTime: toLocalInput(e.endTime), category: e.category ?? "",
    capacity: e.capacity ?? "", coverImage: e.coverImage ?? "", tags: Array.isArray(e.tags) ? e.tags.join(", ") : "",
  };
}

// Note: no organizer field. The backend sets it from the authenticated user.
function buildPayload(f) {
  const p = {
    title: f.title.trim(),
    description: f.description.trim(),
    venue: f.venue,
    startTime: new Date(f.startTime).toISOString(),
    endTime: new Date(f.endTime).toISOString(),
    category: f.category.trim(),
  };
  if (f.capacity !== "") p.capacity = Number(f.capacity);
  if (f.coverImage.trim()) p.coverImage = f.coverImage.trim();
  const tags = f.tags.split(",").map((t) => t.trim()).filter(Boolean);
  if (tags.length || f.tags === "") p.tags = tags;
  return p;
}

export default function EventForm({ initial, submitLabel, onSubmit, onCancel }) {
  const [f, setF] = useState(initial ? fromEvent(initial) : empty);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const venues = useAsync(() => api.get("/venues"), []);
  const venueList = venues.data?.data?.venues ?? [];
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  function validate() {
    const e = {};
    if (!f.title.trim()) e.title = "Add a title.";
    if (!f.description.trim()) e.description = "Add a description.";
    if (!f.venue) e.venue = "Pick a venue.";
    if (!f.category.trim()) e.category = "Add a category.";
    if (!f.startTime) e.startTime = "Pick a start time.";
    if (!f.endTime) e.endTime = "Pick an end time.";
    const start = new Date(f.startTime), end = new Date(f.endTime);
    const startChanged = !initial || f.startTime !== toLocalInput(initial.startTime);
    if (f.startTime && startChanged && start <= new Date()) e.startTime = "Start time must be in the future.";
    if (f.startTime && f.endTime && end <= start) e.endTime = "End time must be after the start time.";
    if (f.capacity !== "" && (!Number.isInteger(Number(f.capacity)) || Number(f.capacity) < 1)) e.capacity = "Capacity must be a whole number of 1 or more.";
    return e;
  }

  async function submit(ev) {
    ev.preventDefault();
    setFormError("");
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length) return;
    setSaving(true);
    try {
      await onSubmit(buildPayload(f));
    } catch (err) {
      setFormError(err.message);
      setErrors(fieldErrors(err.errors));
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5 rounded-2xl bg-white p-5 shadow-card sm:p-7">
      {formError && <Alert tone="error">{formError}</Alert>}
      <Input id="title" label="Title" required value={f.title} onChange={set("title")} error={errors.title} />
      <Textarea id="description" label="Description" required value={f.description} onChange={set("description")} error={errors.description} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Select id="venue" label="Venue" required value={f.venue} onChange={set("venue")} error={errors.venue || (venues.error && "Couldn't load venues.")} disabled={venues.loading}>
          <option value="">{venues.loading ? "Loading venues…" : "Select a venue"}</option>
          {venueList.map((v) => <option key={v._id} value={v._id}>{v.name}</option>)}
        </Select>
        <Input id="category" label="Category" required value={f.category} onChange={set("category")} error={errors.category} hint="Must be a category your backend accepts." />
        <Input id="startTime" label="Starts" type="datetime-local" required value={f.startTime} onChange={set("startTime")} error={errors.startTime} />
        <Input id="endTime" label="Ends" type="datetime-local" required value={f.endTime} onChange={set("endTime")} error={errors.endTime} />
        <Input id="capacity" label="Capacity" type="number" min="1" step="1" value={f.capacity} onChange={set("capacity")} error={errors.capacity} />
        <Input id="coverImage" label="Cover image URL" type="url" value={f.coverImage} onChange={set("coverImage")} error={errors.coverImage} />
      </div>
      <Input id="tags" label="Tags" value={f.tags} onChange={set("tags")} error={errors.tags} hint="Separate with commas." />
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onCancel} disabled={saving}>Cancel</Button>
        <Button type="submit" loading={saving}>{submitLabel}</Button>
      </div>
      {venues.loading && <p className="flex items-center gap-2 text-xs text-slate-500"><Spinner className="h-3 w-3" /> Loading venues…</p>}
    </form>
  );
}
