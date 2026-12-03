"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, Users } from "lucide-react";
import { api } from "@/lib/api";
import { useAsync, useDebounce } from "@/lib/hooks";
import { isBanned, normalizePagination } from "@/lib/format";
import { PAGE_SIZE } from "@/lib/constants";
import PageHeader from "@/components/dashboard/PageHeader";
import Avatar from "@/components/ui/Avatar";
import Badge, { roleTone } from "@/components/ui/Badge";
import Pagination from "@/components/ui/Pagination";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/ui/States";
import UserControls from "./UserControls";

export default function UsersManager() {
  const router = useRouter();
  const role = useSearchParams().get("role") || "";
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const q = useDebounce(search);
  const { data, error, loading, reload } = useAsync(() => api.get("/admin/users", { role, search: q, page, limit: PAGE_SIZE }), [role, q, page]);
  const users = data?.data?.users ?? [];
  const pg = normalizePagination(data?.data?.pagination, page, PAGE_SIZE);

  return (
    <>
      <PageHeader title={role === "organizer" ? "Organizers" : "Users"} description="Search accounts, change roles and manage access." />
      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_200px]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <input aria-label="Search users" placeholder="Search by name, email or matric number…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm" />
        </div>
        <select aria-label="Filter by role" value={role} onChange={(e) => { setPage(1); router.replace(e.target.value ? `/admin/users?role=${e.target.value}` : "/admin/users"); }}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm">
          <option value="">All roles</option><option value="student">Students</option><option value="organizer">Organizers</option><option value="admin">Admins</option>
        </select>
      </div>

      {loading && !data ? <LoadingBlock label="Loading users…" /> : error ? <ErrorState error={error} onRetry={reload} /> : users.length === 0 ? (
        <EmptyState icon={Users} title="No users found" message="Try a different search or role." />
      ) : (
        <ul className={`space-y-3 ${loading ? "opacity-60" : ""}`}>
          {users.map((u) => (
            <li key={u._id} className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-card lg:flex-row lg:items-center lg:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <Avatar name={u.fullname} />
                <div className="min-w-0">
                  <Link href={`/admin/users/${u._id}`} className="block truncate font-bold text-slate-900 hover:text-indigo-600">{u.fullname}</Link>
                  <p className="truncate text-sm text-slate-500">{u.email}{u.matricNumber ? ` · ${u.matricNumber}` : ""}</p>
                  <div className="mt-1 flex gap-1.5"><Badge tone={roleTone[u.role]}>{u.role}</Badge>{isBanned(u) && <Badge tone="red">Banned</Badge>}</div>
                </div>
              </div>
              <UserControls user={u} onChanged={reload} onDeleted={reload} />
            </li>
          ))}
        </ul>
      )}
      {!error && <Pagination page={pg.page} totalPages={pg.totalPages} total={pg.total} onChange={setPage} />}
    </>
  );
}
