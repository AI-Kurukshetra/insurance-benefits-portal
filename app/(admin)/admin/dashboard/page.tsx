"use client";

import AdminStatCard from "@/components/admin/AdminStatCard";
import { DashboardSkeleton } from "@/components/shared/Skeletons";
import { useBilling } from "@/hooks/useBilling";
import { useClaims } from "@/hooks/useClaims";
import { usePlans } from "@/hooks/usePlans";
import { useUsers } from "@/hooks/useUsers";
import { formatCurrency } from "@/lib/utils";

export default function AdminDashboardPage() {
  const { data: usersData, isLoading: usersLoading } = useUsers();
  const { data: plansData, isLoading: plansLoading } = usePlans();
  const { data: claimsData, isLoading: claimsLoading } = useClaims();
  const { data: billingData, isLoading: billingLoading } = useBilling();

  if (usersLoading || plansLoading || claimsLoading || billingLoading) {
    return <DashboardSkeleton />;
  }

  const revenue = (billingData?.data ?? []).reduce((sum, record) => sum + Number(record.amount_paid), 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <AdminStatCard label="Total members" value={String(usersData?.data.length ?? 0)} />
        <AdminStatCard label="Active plans" value={String(plansData?.data.filter((plan) => plan.is_active).length ?? 0)} />
        <AdminStatCard label="Claims pending" value={String(claimsData?.data.filter((c) => c.status === "in_review").length ?? 0)} />
        <AdminStatCard label="Monthly revenue" value={formatCurrency(revenue)} />
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Recent system activity</h2>
        <ul className="mt-3 space-y-2 text-sm text-slate-600">
          {(claimsData?.data ?? []).slice(0, 3).map((claim) => (
            <li key={claim.id}>Claim {claim.claim_number} {claim.status.replace("_", " ")}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

