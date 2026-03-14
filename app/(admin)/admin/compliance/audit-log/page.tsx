"use client";

import AdminTable from "@/components/admin/AdminTable";
import { TableSkeleton } from "@/components/shared/Skeletons";
import { useAuditLog } from "@/hooks/useAuditLog";
import { formatDateTime } from "@/lib/utils";

export default function AuditLogPage() {
  const { data, isLoading, error, refetch } = useAuditLog();
  const logs = data?.data ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Audit Log</h1>

      {isLoading && <TableSkeleton rows={6} />}

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          Unable to load audit log. <button onClick={() => refetch()} className="underline">Retry</button>
        </div>
      )}

      {!isLoading && !error && (
        <AdminTable headers={["Action", "Actor", "Resource", "Time"]}>
          {logs.map((log) => (
            <tr key={log.id} className="border-t border-slate-200">
              <td className="py-3 text-slate-700">{log.action}</td>
              <td className="py-3 text-slate-600">{log.actor_email ?? log.actor_id ?? "system"}</td>
              <td className="py-3 text-slate-600">{log.resource_type ?? "—"}</td>
              <td className="py-3 text-slate-600">{formatDateTime(log.created_at)}</td>
            </tr>
          ))}
        </AdminTable>
      )}
    </div>
  );
}

