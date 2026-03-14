"use client";

import EmptyState from "../../../components/shared/EmptyState";
import { TableSkeleton } from "../../../components/shared/Skeletons";
import BillingCard from "../../../components/billing/BillingCard";
import { useBilling } from "../../../hooks/useBilling";

export default function BillingPage() {
  const { data, isLoading, error, refetch } = useBilling();
  const records = data?.data ?? [];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-slate-900">Billing</h1>

      {isLoading && <TableSkeleton rows={4} />}

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          Unable to load billing records. <button onClick={() => refetch()} className="underline">Retry</button>
        </div>
      )}

      {!isLoading && !error && records.length === 0 && (
        <EmptyState title="No billing records" description="Premium invoices will appear here." />
      )}

      <div className="space-y-3">
        {records.map((record) => (
          <BillingCard key={record.id} record={record} />
        ))}
      </div>
    </div>
  );
}
