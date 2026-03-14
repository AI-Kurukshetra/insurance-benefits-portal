"use client";

import EmptyState from "../../../components/shared/EmptyState";
import { TableSkeleton } from "../../../components/shared/Skeletons";
import { useBeneficiaries } from "../../../hooks/useBeneficiaries";

export default function BeneficiariesPage() {
  const { data, isLoading, error, refetch } = useBeneficiaries();
  const beneficiaries = data?.data ?? [];

  const total = beneficiaries.reduce((sum, item) => sum + Number(item.percentage), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Beneficiaries</h1>
          <p className="text-sm text-slate-500">Total assigned: {total}%</p>
        </div>
        <button className="rounded-full bg-sky-500 px-4 py-2 text-sm text-white">Add beneficiary</button>
      </div>

      {isLoading && <TableSkeleton rows={3} />}

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          Unable to load beneficiaries. <button onClick={() => refetch()} className="underline">Retry</button>
        </div>
      )}

      {!isLoading && !error && beneficiaries.length === 0 && (
        <EmptyState title="No beneficiaries" description="Add beneficiaries for your coverage." />
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        {beneficiaries.map((beneficiary) => (
          <div key={beneficiary.id} className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-slate-900">{beneficiary.full_name}</p>
              <p className="text-xs text-slate-500">{beneficiary.relationship}</p>
            </div>
            <span className="text-sm text-slate-700">{beneficiary.percentage}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
