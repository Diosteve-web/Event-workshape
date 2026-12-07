"use client";
import { useState } from "react";
import Link from "next/link";
import { ImagePlus, Sparkles, Trash2, Upload } from "lucide-react";
import { api } from "@/lib/api";
import { uploadCloudinaryImage } from "@/lib/cloudinary";
import { useAsync } from "@/lib/hooks";
import { useAuth } from "@/context/AuthContext";
import { fieldErrors, idOf, toLocalInput } from "@/lib/format";
import Button from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { Alert, Spinner } from "@/components/ui/States";

const empty = { title: "", description: "", venue: "", startTime: "", endTime: "", category: "", capacity: "", coverImage: "", coverImagePublicId: "", tags: "" };
const CATEGORIES = ["tech", "academic", "social", "sports", "cultural", "religious", "other"];

function fromEvent(e) {
  return {
    title: e.title ?? "", description: e.description ?? "", venue: idOf(e.venue) ?? "",
    startTime: toLocalInput(e.startTime), endTime: toLocalInput(e.endTime), category: e.category ?? "",
    capacity: e.capacity ?? "", coverImage: e.coverImage ?? "", coverImagePublicId: e.coverImagePublicId ?? "", tags: Array.isArray(e.tags) ? e.tags.join(", ") : "",
  };
}

// Note: no organizer field. The backend sets it from the authenticated user.
function buildPayload(f, isEditing) {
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
  else if (isEditing) p.coverImage = null;
  if (f.coverImagePublicId) p.coverImagePublicId = f.coverImagePublicId;
  else if (isEditing) p.coverImagePublicId = null;
  const tags = f.tags.split(",").map((t) => t.trim()).filter(Boolean);
  if (tags.length || f.tags === "") p.tags = tags;
  return p;
}

export default function EventForm({ initial, submitLabel, onSubmit, onCancel }) {
  const { isAdmin } = useAuth();
  const [f, setF] = useState(initial ? fromEvent(initial) : empty);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [uploadingPoster, setUploadingPoster] = useState(false);
  const [imageError, setImageError] = useState("");
  const venues = useAsync(() => api.get("/venues"), []);
  const venueList = venues.data?.data?.venues ?? [];
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  async function uploadPoster(file) {
    if (!file) return;
    setImageError("");
    setUploadingPoster(true);
    try {
      const image = await uploadCloudinaryImage(file, "event");
      setF((current) => ({
        ...current,
        coverImage: image.url,
        coverImagePublicId: image.publicId,
      }));
    } catch (error) {
      setImageError(error.message);
    } finally {
      setUploadingPoster(false);
    }
  }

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

  async function generateDescription() {
    setFormError("");
    if (f.title.trim().length < 3) {
      setErrors((current) => ({ ...current, title: "Add an event title before asking AI to write." }));
      return;
    }
    if (f.description.trim().length < 5) {
      setFormError("Add a few event details in the description box first so AI can write an accurate summary.");
      return;
    }

    setGenerating(true);
    try {
      const venueName = venueList.find((venue) => venue._id === f.venue)?.name;
      const response = await api.post("/ai/describe", {
        title: f.title.trim(),
        notes: f.description.trim(),
        category: f.category || "other",
        venueName,
      });
      setF((current) => ({ ...current, description: response.data.description }));
    } catch (requestError) {
      setFormError(requestError.message || "Could not generate an event description.");
    } finally {
      setGenerating(false);
    }
  }

  async function submit(ev, saveDraft = false) {
    ev?.preventDefault();
    setFormError("");
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length) return;
    setSaving(true);
    try {
      await onSubmit({ ...buildPayload(f, Boolean(initial)), ...(initial ? {} : { saveDraft }) });
    } catch (err) {
      setFormError(err.message);
      setErrors(fieldErrors(err.errors));
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="glass-panel space-y-5 p-5 sm:p-7">
      {formError && <Alert tone="error">{formError}</Alert>}
      <Input id="title" label="Title" required value={f.title} onChange={set("title")} error={errors.title} />
      <div>
        <Textarea id="description" label="Event details and description" required value={f.description} onChange={set("description")} error={errors.description}
          hint="Add the key details first. You can ask AI to polish them into a short event description." />
        <Button type="button" variant="secondary" size="sm" icon={Sparkles} loading={generating} disabled={saving}
          onClick={generateDescription} className="mt-2">
          Write description with AI
        </Button>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Select id="venue" label="Venue" required value={f.venue} onChange={set("venue")} error={errors.venue || (venues.error && "Couldn't load venues.")} disabled={venues.loading}>
          <option value="">{venues.loading ? "Loading venues…" : "Select a venue"}</option>
          {venueList.map((v) => <option key={v._id} value={v._id}>{v.name}</option>)}
        </Select>
        <div className="flex items-end gap-3">
          {isAdmin && (
            <Link href="/admin/venues" target="_blank" rel="noreferrer" className="pb-3 text-xs font-semibold text-violet-700 hover:underline">
              Add or manage venues
            </Link>
          )}
          <Button type="button" size="sm" variant="ghost" onClick={venues.reload} disabled={venues.loading} className="mb-1">
            Refresh venues
          </Button>
        </div>
        <Select id="category" label="Category" required value={f.category} onChange={set("category")} error={errors.category}>
          <option value="">Select a category</option>
          {CATEGORIES.map((category) => <option key={category} value={category}>{category[0].toUpperCase() + category.slice(1)}</option>)}
        </Select>
        <Input id="startTime" label="Starts" type="datetime-local" required value={f.startTime} onChange={set("startTime")} error={errors.startTime} />
        <Input id="endTime" label="Ends" type="datetime-local" required value={f.endTime} onChange={set("endTime")} error={errors.endTime} />
        <Input id="capacity" label="Capacity" type="number" min="1" step="1" value={f.capacity} onChange={set("capacity")} error={errors.capacity} />
      </div>
      <section className="space-y-2" aria-labelledby="event-poster-label">
        <div id="event-poster-label" className="text-sm font-semibold text-slate-700">Event poster</div>
        {imageError && <Alert tone="error">{imageError}</Alert>}
        {f.coverImage ? (
          <div className="flex items-center gap-4 rounded-2xl border border-violet-100 bg-white/80 p-3">
            <img src={f.coverImage} alt="Event poster preview" className="h-28 w-24 rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-800">Poster uploaded</p>
              <p className="mt-1 text-xs text-slate-500">This image will appear on the event card.</p>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                icon={Trash2}
                disabled={uploadingPoster}
                onClick={() => setF((current) => ({ ...current, coverImage: "", coverImagePublicId: "" }))}
                className="mt-2 text-red-600"
              >
                Remove poster
              </Button>
            </div>
          </div>
        ) : (
          <label
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              uploadPoster(event.dataTransfer.files?.[0]);
            }}
            className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-violet-200 bg-violet-50/60 px-5 py-6 text-center transition hover:border-violet-400"
          >
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              disabled={uploadingPoster}
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                uploadPoster(file);
              }}
            />
            {uploadingPoster ? (
              <Upload className="mb-2 h-6 w-6 animate-pulse text-violet-600" aria-hidden />
            ) : (
              <ImagePlus className="mb-2 h-6 w-6 text-violet-600" aria-hidden />
            )}
            <span className="text-sm font-bold text-violet-900">
              {uploadingPoster ? "Uploading poster…" : "Drag & drop your event poster"}
            </span>
            <span className="mt-1 text-xs text-slate-500">or browse files · JPG, PNG, WEBP · max 8 MB</span>
          </label>
        )}
      </section>
      <Input id="tags" label="Tags" value={f.tags} onChange={set("tags")} error={errors.tags} hint="Separate with commas." />
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onCancel} disabled={saving || uploadingPoster}>Cancel</Button>
        {!initial && <Button variant="secondary" loading={saving} disabled={generating || uploadingPoster} onClick={(event) => submit(event, true)}>Save draft</Button>}
        <Button type="submit" loading={saving} disabled={generating || uploadingPoster}>{initial ? submitLabel : isAdmin ? "Publish event" : "Submit for review"}</Button>
      </div>
      {venues.loading && <p className="flex items-center gap-2 text-xs text-slate-500"><Spinner className="h-3 w-3" /> Loading venues…</p>}
    </form>
  );
}
