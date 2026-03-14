"use client";

import AdminTable from "@/components/admin/AdminTable";
import { TableSkeleton } from "@/components/shared/Skeletons";
import { usePlans } from "@/hooks/usePlans";

export default function AdminPlansPage() {
  const { data, isLoading, error, refetch } = usePlans();
  const plans = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Plans</h1>
        <a href="/admin/plans/new" className="rounded-full bg-sky-500 px-4 py-2 text-sm text-white">Create plan</a>
      </div>

      {isLoading && <TableSkeleton rows={4} />}

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          Unable to load plans. <button onClick={() => refetch()} className="underline">Retry</button>
        </div>
      )}

      {!isLoading && !error && (
        <AdminTable headers={["Name", "Tier", "Status"]}>
          {plans.map((plan) => (
            <tr key={plan.id} className="border-t border-slate-200">
              <td className="py-3 text-slate-700"><a href={`/admin/plans/${plan.id}`} className="text-sky-600">{plan.name}</a></td>
              <td className="py-3 text-slate-600">{plan.tier}</td>
              <td className="py-3 text-slate-600">{plan.is_active ? "Active" : "Inactive"}</td>
            </tr>
          ))}
        </AdminTable>
      )}
    </div>
  );
}

