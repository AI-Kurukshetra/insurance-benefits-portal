import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ClaimCardProps } from "../../lib/types";
import { formatCurrency, formatDateShort, getClaimStatusConfig } from "../../lib/utils";

export default function ClaimCard({ claim, onView }: ClaimCardProps) {
  const status = getClaimStatusConfig(claim.status);

  return (
    <div
      className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-slate-300 hover:shadow-md"
      data-testid={`claim-card-${claim.id}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">{formatDateShort(claim.created_at)}</p>
          <h3 className="mt-1 text-lg font-semibold text-slate-900">{claim.claim_number}</h3>
          <p className="mt-2 text-sm text-slate-600">{claim.claim_type}</p>
        </div>
        <div className="text-right">
          <span
            className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold"
            style={{ color: status.color, backgroundColor: status.bgColor }}
          >
            {status.label}
          </span>
          <p className="mt-2 text-sm text-slate-900">{formatCurrency(claim.amount_billed)}</p>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
        <span>Plan: {claim.plan_type.toUpperCase()}</span>
        {onView ? (
          <button
            type="button"
            onClick={() => onView(claim)}
            className="inline-flex items-center gap-1 text-sky-600"
            data-testid={`claim-view-${claim.id}`}
          >
            View
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <Link href={`/claims/${claim.id}`} className="inline-flex items-center gap-1 text-sky-600">
            View
            <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
    </div>
  );
}
