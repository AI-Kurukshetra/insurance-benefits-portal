"use client";

import ClaimCard from "../../../components/claims/ClaimCard";
import { DashboardSkeleton } from "../../../components/shared/Skeletons";
import { useBilling } from "../../../hooks/useBilling";
import { useClaims } from "../../../hooks/useClaims";
import { useEnrollments } from "../../../hooks/useEnrollments";
import { useWellnessScore } from "../../../hooks/useWellness";
import { formatCurrency } from "../../../lib/utils";

export default function DashboardPage() {
  const { data: claimsData, isLoading: claimsLoading } = useClaims();
  const { data: enrollmentsData, isLoading: enrollmentsLoading } = useEnrollments("active");
  const { data: billingData, isLoading: billingLoading } = useBilling();
  const { data: wellnessData, isLoading: wellnessLoading } = useWellnessScore();

  if (claimsLoading || enrollmentsLoading || billingLoading || wellnessLoading) {
    return <DashboardSkeleton />;
  }

  const claims = claimsData?.data ?? [];
  const enrollments = enrollmentsData?.data ?? [];
  const billing = billingData?.data ?? [];
  const nextBill = billing[0];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Active plans", value: String(enrollments.length) },
          { label: "Claims in review", value: String(claims.filter((c) => c.status === "in_review").length) },
          { label: "Wellness score", value: String(wellnessData?.data.score ?? 0) },
          { label: "Next bill", value: nextBill ? formatCurrency(nextBill.amount_due) : "-" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs uppercase text-slate-400">{stat.label}</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{stat.value}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-slate-900">Recent claims</h2>
          <div className="mt-4 space-y-3">
            {claims.slice(0, 3).map((claim) => (
              <ClaimCard key={claim.id} claim={claim} />
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-slate-900">Wellness summary</h2>
          <p className="mt-2 text-sm text-slate-600">You are trending {wellnessData?.data.trend ?? "up"}.</p>
          <div className="mt-4 rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
            Next perk unlocks at 1,000 points.
          </div>
        </div>
      </div>
    </div>
  );
}
