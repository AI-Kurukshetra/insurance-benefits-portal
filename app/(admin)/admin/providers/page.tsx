"use client";

import AdminTable from "@/components/admin/AdminTable";
import { TableSkeleton } from "@/components/shared/Skeletons";
import { useProviders } from "@/hooks/useProviders";

export default function AdminProvidersPage() {
  const { data, isLoading, error, refetch } = useProviders();
  const providers = data?.data ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Providers</h1>

      {isLoading && <TableSkeleton rows={4} />}

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          Unable to load providers. <button onClick={() => refetch()} className="underline">Retry</button>
        </div>
      )}

      {!isLoading && !error && (
        <AdminTable headers={["Provider", "Status"]}>
          {providers.map((provider) => (
            <tr key={provider.id} className="border-t border-slate-200">
              <td className="py-3 text-slate-700">{provider.name}</td>
              <td className="py-3 text-slate-600">{provider.is_active ? "Active" : "Inactive"}</td>
            </tr>
          ))}
        </AdminTable>
      )}
    </div>
  );
}

