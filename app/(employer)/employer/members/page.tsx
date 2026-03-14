"use client";

import AdminTable from "@/components/admin/AdminTable";
import { TableSkeleton } from "@/components/shared/Skeletons";
import { useUsers } from "@/hooks/useUsers";

export default function EmployerMembersPage() {
  const { data, isLoading, error, refetch } = useUsers();
  const members = data?.data ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Members</h1>

      {isLoading && <TableSkeleton rows={4} />}

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          Unable to load members. <button onClick={() => refetch()} className="underline">Retry</button>
        </div>
      )}

      {!isLoading && !error && (
        <AdminTable headers={["Name", "Email", "Status"]}>
          {members.map((member) => (
            <tr key={member.id} className="border-t border-slate-200">
              <td className="py-3 text-slate-700">{member.full_name}</td>
              <td className="py-3 text-slate-600">{member.email}</td>
              <td className="py-3 text-slate-600">{member.onboarding_complete ? "Active" : "Pending"}</td>
            </tr>
          ))}
        </AdminTable>
      )}
    </div>
  );
}

