"use client";
import { useState } from "react";
import { ArrowUpCircle, Ban, CheckCircle2, ShieldCheck, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { isBanned } from "@/lib/format";
import Button from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/Modal";
import { Alert } from "@/components/ui/States";

const ROLE_OPTIONS = ["student", "organizer", "admin"];

// Role / ban / delete controls. Self-actions are disabled for clarity, but the
// backend independently rejects them (400) and every other unauthorised action (403).
export default function UserControls({ user, onChanged, onDeleted }) {
  const { user: me } = useAuth();
  const self = user._id === me._id;
  const banned = isBanned(user);
  const [dialog, setDialog] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(fn) {
    setBusy(true); setError("");
    try {
      await fn();
      setDialog(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const changeRole = () => run(async () => { await api.patch(`/admin/users/${user._id}/role`, { role: dialog.role }); onChanged?.(); });
  const ban = () => run(async () => { await api.patch(`/admin/users/${user._id}/ban`, { banned: true }); onChanged?.(); });
  const unban = () => run(async () => { await api.patch(`/admin/users/${user._id}/ban`, { banned: false }); onChanged?.(); });
  const verify = () => run(async () => { await api.patch(`/admin/users/${user._id}/verify`, { verified: !user.isOrganizerVerified }); onChanged?.(); });
  const remove = () => run(async () => { await api.del(`/admin/users/${user._id}`); onDeleted?.(); });

  const selfTitle = "You can't change your own account here.";
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <select aria-label={`Role for ${user.fullname}`} value={user.role} disabled={self || busy} title={self ? selfTitle : undefined}
          onChange={(e) => { setError(""); setDialog({ type: "role", role: e.target.value }); }}
          className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold disabled:bg-slate-50 disabled:text-slate-400">
          {ROLE_OPTIONS.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
        {banned
          ? <Button size="sm" variant="secondary" icon={CheckCircle2} disabled={self} loading={busy && !dialog} onClick={unban}>Restore access</Button>
          : <Button size="sm" variant="secondary" icon={Ban} disabled={self} title={self ? selfTitle : undefined} onClick={() => { setError(""); setDialog({ type: "ban" }); }}>Suspend</Button>}
        {user.role === "organizer" && (
          <>
            <Button size="sm" variant="secondary" icon={ShieldCheck} disabled={self} onClick={() => { setError(""); setDialog({ type: "verify" }); }}>
              {user.isOrganizerVerified ? "Remove verified" : "Verify"}
            </Button>
            <Button size="sm" variant="secondary" icon={ArrowUpCircle} disabled={self}
              onClick={() => { setError(""); setDialog({ type: "role", role: "admin" }); }}>
              Promote
            </Button>
          </>
        )}
        <Button size="sm" variant="secondary" icon={Trash2} className="text-red-600 hover:bg-red-50" disabled={self} title={self ? selfTitle : undefined} onClick={() => { setError(""); setDialog({ type: "delete" }); }}>Delete</Button>
      </div>
      {error && !dialog && <div className="mt-2"><Alert tone="error">{error}</Alert></div>}

      <ConfirmDialog open={dialog?.type === "role"} title={dialog?.role === "admin" ? "Promote this organizer?" : "Change role?"}
        variant="primary" confirmLabel={dialog?.role === "admin" ? "Promote to admin" : "Change role"} loading={busy} error={error}
        message={`${user.fullname} will become ${dialog?.role}. Their permissions change immediately.`} onConfirm={changeRole} onCancel={() => setDialog(null)} />
      <ConfirmDialog open={dialog?.type === "ban"} title="Suspend this user?" confirmLabel="Suspend access" loading={busy} error={error}
        message={`${user.fullname} won't be able to sign in until access is restored.`} onConfirm={ban} onCancel={() => setDialog(null)} />
      <ConfirmDialog open={dialog?.type === "verify"} title={user.isOrganizerVerified ? "Remove organizer verification?" : "Verify this organizer?"}
        confirmLabel={user.isOrganizerVerified ? "Remove verification" : "Verify organizer"} variant="primary" loading={busy} error={error}
        message={user.isOrganizerVerified
          ? `${user.fullname} will no longer have verified organizer status.`
          : `${user.fullname} will be marked as a verified organizer.`}
        onConfirm={verify} onCancel={() => setDialog(null)} />
      <ConfirmDialog open={dialog?.type === "delete"} title="Delete this user?" confirmLabel="Delete user" loading={busy} error={error}
        message={`${user.fullname}'s account will be permanently deleted. What happens to events they own is decided by the backend.`} onConfirm={remove} onCancel={() => setDialog(null)} />
    </div>
  );
}
