"use client";

import { TableSkeleton } from "@/components/shared/Skeletons";
import { useClaims } from "@/hooks/useClaims";
import { formatCurrency, formatDateShort, getClaimStatusConfig } from "@/lib/utils";

export default function AdminClaimsPage() {
  const { data, isLoading, error, refetch } = useClaims();
  const claims = data?.data ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Claims</h1>

      {isLoading && <TableSkeleton rows={4} />}

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          Unable to load claims. <button onClick={() => refetch()} className="underline">Retry</button>
        </div>
      )}

      <div className="space-y-3">
        {claims.map((claim) => {
          const status = getClaimStatusConfig(claim.status);
          return (
            <a key={claim.id} href={`/admin/claims/${claim.id}`} className="block rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">{formatDateShort(claim.created_at)}</p>
                  <h3 className="text-lg font-semibold text-slate-900">{claim.claim_number}</h3>
                </div>
                <div className="text-right">
                  <span className="rounded-full px-3 py-1 text-xs" style={{ color: status.color, backgroundColor: status.bgColor }}>
                    {status.label}
                  </span>
                  <p className="mt-2 text-sm text-slate-700">{formatCurrency(claim.amount_billed)}</p>
                </div>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}

