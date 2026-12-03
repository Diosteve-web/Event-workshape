"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { api } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { formatDate, isBanned } from "@/lib/format";
import Avatar from "@/components/ui/Avatar";
import Badge, { roleTone } from "@/components/ui/Badge";
import { ErrorState, LoadingBlock } from "@/components/ui/States";
import UserControls from "./UserControls";

export default function UserDetail({ id }) {
  const router = useRouter();
  const { data, error, loading, reload } = useAsync(() => api.get(`/admin/users/${id}`), [id]);
  const u = data?.data?.user;

  return (
    <>
      <Link href="/admin/users" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:underline"><ArrowLeft className="h-4 w-4" aria-hidden /> Back to users</Link>
      {loading && !data ? <LoadingBlock /> : error ? <ErrorState error={error} onRetry={reload} /> : u && (
        <div className="space-y-6 rounded-2xl bg-white p-6 shadow-card">
          <div className="flex items-center gap-4">
            <Avatar name={u.fullname} size="lg" />
            <div>
              <h1 className="text-xl font-extrabold text-slate-900">{u.fullname}</h1>
              <div className="mt-1 flex gap-1.5"><Badge tone={roleTone[u.role]}>{u.role}</Badge>{isBanned(u) && <Badge tone="red">Banned</Badge>}</div>
            </div>
          </div>
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div><dt className="text-slate-500">Email</dt><dd className="font-semibold text-slate-900">{u.email ?? "—"}</dd></div>
            <div><dt className="text-slate-500">Matric number</dt><dd className="font-semibold text-slate-900">{u.matricNumber ?? "—"}</dd></div>
            <div><dt className="text-slate-500">Joined</dt><dd className="font-semibold text-slate-900">{formatDate(u.createdAt)}</dd></div>
            <div><dt className="text-slate-500">User ID</dt><dd className="break-all font-mono text-xs text-slate-700">{u._id}</dd></div>
          </dl>
          <div className="border-t border-slate-100 pt-5">
            <h2 className="mb-3 text-sm font-bold text-slate-900">Manage account</h2>
            <UserControls user={u} onChanged={reload} onDeleted={() => router.replace("/admin/users")} />
          </div>
        </div>
      )}
    </>
  );
}
