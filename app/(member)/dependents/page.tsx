"use client";

import EmptyState from "../../../components/shared/EmptyState";
import { TableSkeleton } from "../../../components/shared/Skeletons";
import { useDependents } from "../../../hooks/useDependents";
import { formatDate } from "../../../lib/utils";

export default function DependentsPage() {
  const { data, isLoading, error, refetch } = useDependents();
  const dependents = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Dependents</h1>
        <button className="rounded-full bg-sky-500 px-4 py-2 text-sm text-white">Add dependent</button>
      </div>

      {isLoading && <TableSkeleton rows={3} />}

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          Unable to load dependents. <button onClick={() => refetch()} className="underline">Retry</button>
        </div>
      )}

      {!isLoading && !error && dependents.length === 0 && (
        <EmptyState title="No dependents" description="Add family members to extend coverage." />
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="space-y-3">
          {dependents.map((dep) => (
            <div key={dep.id} className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-slate-900">{dep.full_name}</p>
                <p className="text-xs text-slate-500">{dep.relationship}  {formatDate(dep.date_of_birth)}</p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs ${dep.verification_status === "verified" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}
              >
                {dep.verification_status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
