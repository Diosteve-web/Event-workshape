"use client";

import { useState } from "react";
import { Search, Users } from "lucide-react";
import { api } from "@/lib/api";
import { useAsync, useDebounce } from "@/lib/hooks";
import { normalizePagination } from "@/lib/format";
import { PAGE_SIZE } from "@/lib/constants";
import PageHeader from "@/components/dashboard/PageHeader";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Pagination from "@/components/ui/Pagination";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/ui/States";
import UserControls from "./UserControls";

export default function OrganizersManager() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const query = useDebounce(search);
  const { data, error, loading, reload } = useAsync(
    () => api.get("/admin/users", { role: "organizer", search: query, page, limit: PAGE_SIZE }),
    [query, page]
  );
  const organizers = data?.data?.users ?? [];
  const pagination = normalizePagination(data?.data?.pagination, page, PAGE_SIZE);

  return (
    <>
      <PageHeader title="Organizers" description="Meet the organizations bringing campus events to life." />
      <div className="glass-panel mb-5 p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <input aria-label="Search organizers" placeholder="Search by name, email or matric number…" value={search}
            onChange={(event) => { setSearch(event.target.value); setPage(1); }}
            className="w-full rounded-xl border border-violet-200 bg-white/80 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-violet-100" />
        </div>
      </div>

      {loading && !data ? <LoadingBlock label="Loading organizers…" /> : error ? <ErrorState error={error} onRetry={reload} /> : organizers.length === 0 ? (
        <EmptyState icon={Users} title="No organizers found" message="Try another search. Registered organizer accounts will appear here." />
      ) : (
        <ul className={`space-y-3 ${loading ? "opacity-60" : ""}`}>
          {organizers.map((organizer) => (
            <li key={organizer._id} className="glass-panel flex flex-col gap-4 p-4 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex min-w-0 items-start gap-3">
                <Avatar name={organizer.fullname} />
                <div className="min-w-0">
                  <p className="truncate font-bold text-slate-900">{organizer.organizerProfile?.organizationName || organizer.fullname}</p>
                  <p className="truncate text-sm text-slate-600">{organizer.fullname} · {organizer.email || organizer.matricNumber}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    {organizer.organizerProfile?.description && <Badge>{organizer.organizerProfile.description}</Badge>}
                    <Badge tone={organizer.isOrganizerVerified ? "green" : "amber"}>{organizer.isOrganizerVerified ? "Verified" : "Verification pending"}</Badge>
                    <Badge tone="indigo">{organizer.eventsHostedCount ?? 0} hosted events</Badge>
                  </div>
                </div>
              </div>
              <UserControls user={organizer} onChanged={reload} onDeleted={reload} />
            </li>
          ))}
        </ul>
      )}
      {!error && <Pagination page={pagination.page} totalPages={pagination.totalPages} total={pagination.total} onChange={setPage} />}
    </>
  );
}
