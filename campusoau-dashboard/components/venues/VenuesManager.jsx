"use client";
import { useState } from "react";
import { ImageIcon, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { getCoords } from "@/lib/format";
import PageHeader from "@/components/dashboard/PageHeader";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { ConfirmDialog, Modal } from "@/components/ui/Modal";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/ui/States";
import VenueForm from "./VenueForm";

export default function VenuesManager() {
  const { data, error, loading, reload } = useAsync(() => api.get("/venues"), []);
  const venues = data?.data?.venues ?? [];
  const [editing, setEditing] = useState(null); // null | "new" | venue
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  async function confirmDelete() {
    setDeleting(true); setDeleteError("");
    try {
      await api.del(`/venues/${toDelete._id}`);
      setToDelete(null);
      reload();
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <PageHeader title="Venues" description="Places events can be held. Only admins can change these."
        actions={<Button icon={Plus} onClick={() => setEditing("new")}>Add venue</Button>} />

      {loading && !data ? <LoadingBlock label="Loading venues…" /> : error ? <ErrorState error={error} onRetry={reload} /> : venues.length === 0 ? (
        <EmptyState icon={MapPin} title="No venues yet" message="Add a venue so organizers can attach events to it." action={<Button icon={Plus} onClick={() => setEditing("new")}>Add venue</Button>} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {venues.map((v) => {
            const c = getCoords(v);
            return (
              <li key={v._id} className="glass-panel flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-bold text-slate-900">{v.name}</h2>
                    {v.category && <Badge tone="indigo">{v.category}</Badge>}
                  </div>
                  {v.description && <p className="mt-2 line-clamp-3 text-sm text-slate-500">{v.description}</p>}
                  {c && <p className="mt-2 flex items-center gap-1 text-xs text-slate-500"><MapPin className="h-3.5 w-3.5" aria-hidden />Campus location selected</p>}
                  {v.needsReview && <Badge tone="amber">Needs review</Badge>}
                  {v.images?.length > 0 && (
                    <p className="mt-2 flex items-center gap-1 text-xs text-slate-400">
                      <ImageIcon className="h-3.5 w-3.5" aria-hidden />{v.images.length} image{v.images.length === 1 ? "" : "s"}
                    </p>
                  )}
                </div>
                <div className="mt-4 flex gap-2">
                  <Button size="sm" variant="secondary" icon={Pencil} aria-label={`Edit ${v.name}`} onClick={() => setEditing(v)}>Edit</Button>
                  <Button size="sm" variant="secondary" icon={Trash2} aria-label={`Delete ${v.name}`} className="text-red-600 hover:bg-red-50" onClick={() => { setDeleteError(""); setToDelete(v); }}>Delete</Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Modal open={editing !== null} title={editing === "new" ? "Add venue" : "Edit venue"} onClose={() => setEditing(null)}>
        {editing !== null && (
          <VenueForm
            initial={editing === "new" ? null : editing}
            submitLabel={editing === "new" ? "Add venue" : "Save changes"}
            onCancel={() => setEditing(null)}
            onSubmit={async (payload) => {
              if (editing === "new") await api.post("/venues", payload);
              else await api.patch(`/venues/${editing._id}`, payload);
              setEditing(null);
              reload();
            }}
          />
        )}
      </Modal>
      <ConfirmDialog open={Boolean(toDelete)} title="Delete this venue?" confirmLabel="Delete venue" loading={deleting} error={deleteError}
        message={`“${toDelete?.name ?? ""}” will be permanently removed. Events that use it may be affected.`} onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
    </>
  );
}
