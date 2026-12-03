"use client";
import { useState } from "react";
import { fieldErrors, getCoords } from "@/lib/format";
import Button from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Field";
import { Alert } from "@/components/ui/States";

export default function VenueForm({ initial, submitLabel, onSubmit, onCancel }) {
  const c = getCoords(initial);
  const [f, setF] = useState({
    name: initial?.name ?? "", category: initial?.category ?? "", description: initial?.description ?? "",
    latitude: c?.latitude ?? "", longitude: c?.longitude ?? "",
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  async function submit(ev) {
    ev.preventDefault();
    const v = {};
    if (!f.name.trim()) v.name = "Add a name.";
    if (!f.category.trim()) v.category = "Add a category.";
    const lat = f.latitude === "" ? null : Number(f.latitude), lng = f.longitude === "" ? null : Number(f.longitude);
    if (lat !== null && (Number.isNaN(lat) || lat < -90 || lat > 90)) v.latitude = "Latitude must be between -90 and 90.";
    if (lng !== null && (Number.isNaN(lng) || lng < -180 || lng > 180)) v.longitude = "Longitude must be between -180 and 180.";
    if ((lat === null) !== (lng === null)) v[lat === null ? "latitude" : "longitude"] = "Provide both latitude and longitude, or neither.";
    setErrors(v); setFormError("");
    if (Object.keys(v).length) return;

    const payload = { name: f.name.trim(), category: f.category.trim() };
    if (f.description.trim()) payload.description = f.description.trim();
    if (lat !== null) { payload.latitude = lat; payload.longitude = lng; }
    setSaving(true);
    try {
      await onSubmit(payload);
    } catch (err) {
      setFormError(err.message); setErrors(fieldErrors(err.errors)); setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {formError && <Alert tone="error">{formError}</Alert>}
      <Input id="v-name" label="Name" required value={f.name} onChange={set("name")} error={errors.name} />
      <Input id="v-category" label="Category" required value={f.category} onChange={set("category")} error={errors.category} hint="Must be a category your backend accepts." />
      <Textarea id="v-description" label="Description" rows={3} value={f.description} onChange={set("description")} error={errors.description} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input id="v-lat" label="Latitude" type="number" step="any" value={f.latitude} onChange={set("latitude")} error={errors.latitude} />
        <Input id="v-lng" label="Longitude" type="number" step="any" value={f.longitude} onChange={set("longitude")} error={errors.longitude} />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onCancel} disabled={saving}>Cancel</Button>
        <Button type="submit" loading={saving}>{submitLabel}</Button>
      </div>
    </form>
  );
}
