"use client";

import { useUsers } from "@/hooks/useUsers";
import { TableSkeleton } from "@/components/shared/Skeletons";

export default function EmployerDashboardPage() {
  const { data, isLoading } = useUsers();
  const members = data?.data ?? [];

  if (isLoading) return <TableSkeleton rows={3} />;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Active members", value: String(members.length) },
          { label: "Open enrollment", value: "Nov 1 - Dec 15" },
          { label: "Claims this month", value: "32" },
          { label: "Utilization", value: "78%" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs uppercase text-slate-400">{stat.label}</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{stat.value}</p>
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Recent enrollment activity</h2>
        <div className="mt-4 space-y-3">
          {[
            "Alex Johnson enrolled in Dental Complete",
            "Jamie Johnson added as dependent",
            "Riley Johnson added as dependent",
          ].map((activity) => (
            <div key={activity} className="rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-600">
              {activity}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

