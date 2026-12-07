"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { ImagePlus, MapPin, Search, Trash2, Upload } from "lucide-react";
import { api } from "@/lib/api";
import { fieldErrors, getCoords } from "@/lib/format";
import Button from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { Alert } from "@/components/ui/States";

const VenueMapPicker = dynamic(() => import("./VenueMapPicker"), {
  ssr: false,
  loading: () => <div className="h-64 animate-pulse rounded-xl bg-violet-50" />,
});

const categories = [
  ["lecture_hall", "Lecture hall"],
  ["event_center", "Event center"],
  ["faculty", "Faculty"],
  ["library", "Library"],
  ["hostel", "Hostel"],
  ["cafeteria", "Cafeteria"],
  ["sports", "Sports"],
  ["other", "Other"],
];

export default function VenueForm({ initial, submitLabel, onSubmit, onCancel }) {
  const coords = getCoords(initial);
  const [form, setForm] = useState({
    name: initial?.name ?? "",
    category: initial?.category ?? "other",
    description: initial?.description ?? "",
  });
  const [selectedPlace, setSelectedPlace] = useState(
    initial?.geoapifyPlaceId && coords
      ? {
          placeId: initial.geoapifyPlaceId,
          name: initial.name,
          displayName: initial.name,
          latitude: coords.latitude,
          longitude: coords.longitude,
        }
      : null
  );
  const [search, setSearch] = useState("");
  const [places, setPlaces] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [mapOpen, setMapOpen] = useState(false);
  const [mapPoint, setMapPoint] = useState(coords);
  const [images, setImages] = useState(initial?.images ?? []);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const fileInput = useRef(null);

  useEffect(() => {
    const query = search.trim();
    if (selectedPlace) {
      setPlaces([]);
      setSearching(false);
      return undefined;
    }
    if (query.length < 3) {
      setPlaces([]);
      setSearchError("");
      setSearching(false);
      return undefined;
    }

    let active = true;
    setSearching(true);
    setSearchError("");
    const timeout = setTimeout(async () => {
      try {
        const response = await api.get("/venues/search-places", { q: query });
        if (active) setPlaces(response.data?.results ?? []);
      } catch (error) {
        if (active) setSearchError(error.message);
      } finally {
        if (active) setSearching(false);
      }
    }, 500);

    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, [search, selectedPlace]);

  const setField = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  function choosePlace(place) {
    setSelectedPlace(place);
    setMapPoint({ latitude: place.latitude, longitude: place.longitude });
    setSearch(place.displayName);
    setPlaces([]);
    setErrors((current) => ({ ...current, place: undefined }));
  }

  async function pickMapPoint(point) {
    setMapPoint(point);
    setSearchError("");
    try {
      const response = await api.get("/venues/reverse-geocode", {
        lat: point.latitude,
        lng: point.longitude,
      });
      choosePlace(response.data.place);
    } catch (error) {
      setSelectedPlace(null);
      setSearchError(error.message);
    }
  }

  async function uploadFile(file) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFormError("Choose an image file.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setFormError("Each image must be 8 MB or smaller.");
      return;
    }
    if (images.length >= 8) {
      setFormError("A venue can have up to 8 images.");
      return;
    }

    setUploading(true);
    setFormError("");
    try {
      const signatureResponse = await api.post("/uploads/signature", {});
      const signature = signatureResponse.data;
      const body = new FormData();
      body.append("file", file);
      body.append("api_key", signature.apiKey);
      body.append("timestamp", String(signature.timestamp));
      body.append("folder", signature.folder);
      body.append("signature", signature.signature);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(signature.cloudName)}/image/upload`,
        { method: "POST", body }
      );
      const result = await response.json();
      if (!response.ok || !result.secure_url || !result.public_id) {
        throw new Error(result.error?.message || "The image upload failed.");
      }
      setImages((current) => [
        ...current,
        { url: result.secure_url, publicId: result.public_id },
      ]);
    } catch (error) {
      setFormError(error.message || "The image could not be uploaded.");
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  async function submit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = "Add a venue name.";
    if (!selectedPlace?.placeId) nextErrors.place = "Search for and select a campus location.";
    setErrors(nextErrors);
    setFormError("");
    if (Object.keys(nextErrors).length) return;

    setSaving(true);
    try {
      await onSubmit({
        name: form.name.trim(),
        category: form.category,
        description: form.description.trim(),
        placeId: selectedPlace.placeId,
        images,
      });
    } catch (error) {
      setFormError(error.message);
      setErrors(fieldErrors(error.errors));
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {formError && <Alert tone="error">{formError}</Alert>}
      <Input
        id="v-name"
        label="Venue name"
        required
        value={form.name}
        onChange={setField("name")}
        error={errors.name}
        placeholder="e.g. Oduduwa Hall"
      />
      <Select
        id="v-category"
        label="Category"
        required
        value={form.category}
        onChange={setField("category")}
        error={errors.category}
      >
        {categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </Select>
      <Textarea
        id="v-description"
        label="Description"
        rows={3}
        value={form.description}
        onChange={setField("description")}
        error={errors.description}
        placeholder="A short note to help students find this place"
      />

      <section className="space-y-2" aria-labelledby="venue-location-label">
        <div id="venue-location-label" className="text-sm font-semibold text-slate-700">Campus location</div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" aria-hidden />
          <input
            id="v-place-search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setSelectedPlace(null);
            }}
            placeholder="Search OAU, e.g. Amphitheatre"
            aria-label="Search for a campus venue"
            aria-invalid={Boolean(errors.place)}
            className="w-full rounded-xl border border-violet-200 bg-white/80 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-200"
          />
          {searching && <span className="absolute right-3 top-3 text-xs text-slate-400">Searching…</span>}
          {places.length > 0 && (
            <ul className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-xl border border-violet-100 bg-white p-1 shadow-xl">
              {places.map((place) => (
                <li key={place.placeId}>
                  <button
                    type="button"
                    onClick={() => choosePlace(place)}
                    className="flex w-full items-start gap-2 rounded-lg px-3 py-2 text-left hover:bg-violet-50"
                  >
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" aria-hidden />
                    <span>
                      <span className="block text-sm font-medium text-slate-800">{place.name}</span>
                      <span className="block text-xs text-slate-500">{place.displayName}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {errors.place && <p role="alert" className="text-xs text-red-600">{errors.place}</p>}
        {searchError && <p role="alert" className="text-xs text-red-600">{searchError}</p>}
        {selectedPlace && (
          <p className="flex items-start gap-2 rounded-lg bg-violet-50 px-3 py-2 text-xs text-violet-800">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <span>Selected: {selectedPlace.displayName}</span>
          </p>
        )}
        <button
          type="button"
          onClick={() => setMapOpen((open) => !open)}
          className="text-sm font-semibold text-violet-700 hover:text-violet-900"
        >
          {mapOpen ? "Hide map" : "Can’t find it? Pin on map"}
        </button>
        {mapOpen && (
          <div className="space-y-2">
            <p className="text-xs text-slate-500">Click a point on the OAU campus map to look up its place name.</p>
            <VenueMapPicker point={mapPoint} onPick={pickMapPoint} />
          </div>
        )}
      </section>

      <section className="space-y-2" aria-labelledby="venue-images-label">
        <div id="venue-images-label" className="text-sm font-semibold text-slate-700">Venue images</div>
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            uploadFile(event.dataTransfer.files?.[0]);
          }}
          disabled={uploading || images.length >= 8}
          className="flex min-h-28 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-violet-200 bg-violet-50/60 px-4 py-5 text-center transition hover:border-violet-400 disabled:opacity-60"
        >
          {uploading ? <Upload className="mb-2 h-5 w-5 animate-pulse text-violet-600" aria-hidden /> : <ImagePlus className="mb-2 h-5 w-5 text-violet-600" aria-hidden />}
          <span className="text-sm font-semibold text-violet-900">{uploading ? "Uploading image…" : "Drag & drop an image here"}</span>
          <span className="mt-1 text-xs text-slate-500">or browse files · max 8 MB each · up to 8 images</span>
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(event) => uploadFile(event.target.files?.[0])}
        />
        {images.length > 0 && (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {images.map((image) => (
              <li key={image.publicId} className="overflow-hidden rounded-lg border border-violet-100 bg-white">
                <img src={image.url} alt="Venue" className="h-24 w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImages((current) => current.filter((entry) => entry.publicId !== image.publicId))}
                  className="flex w-full items-center justify-center gap-1 py-1.5 text-xs text-red-600 hover:bg-red-50"
                  aria-label="Remove venue image"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden /> Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="flex justify-end gap-2 border-t border-violet-100 pt-4">
        <Button variant="secondary" onClick={onCancel} disabled={saving || uploading}>Cancel</Button>
        <Button type="submit" loading={saving}>{submitLabel}</Button>
      </div>
    </form>
  );
}
