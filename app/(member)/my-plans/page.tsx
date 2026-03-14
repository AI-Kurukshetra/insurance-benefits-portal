"use client";

import EmptyState from "../../../components/shared/EmptyState";
import { PlanGridSkeleton } from "../../../components/shared/Skeletons";
import { useEnrollments } from "../../../hooks/useEnrollments";
import { formatCurrency } from "../../../lib/utils";

export default function MyPlansPage() {
  const { data, isLoading, error, refetch } = useEnrollments("active");
  const enrollments = data?.data ?? [];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-slate-900">My Plans</h1>

      {isLoading && <PlanGridSkeleton />}

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          Unable to load enrollments. <button onClick={() => refetch()} className="underline">Retry</button>
        </div>
      )}

      {!isLoading && !error && enrollments.length === 0 && (
        <EmptyState title="No active plans" description="Get covered to access your benefits." actionLabel="Get covered" actionHref="/get-covered" />
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {enrollments.map((enrollment) => (
          <div key={enrollment.id} className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-lg font-semibold text-slate-900">{enrollment.plan.name}</h3>
            <p className="text-sm text-slate-500">{enrollment.plan.tier}</p>
            <p className="mt-2 text-xl font-semibold text-slate-900">{formatCurrency(enrollment.premium_amount)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
