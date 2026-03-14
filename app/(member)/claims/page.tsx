"use client";

import ClaimCard from "../../../components/claims/ClaimCard";
import EmptyState from "../../../components/shared/EmptyState";
import { ClaimsListSkeleton } from "../../../components/shared/Skeletons";
import { useClaims } from "../../../hooks/useClaims";

export default function ClaimsPage() {
  const { data, isLoading, error, refetch } = useClaims();
  const claims = data?.data ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-slate-900">Claims</h1>
        <a
          href="/claims/new"
          className="rounded-full bg-sky-500 px-4 py-2 text-sm text-white"
          data-testid="claims-new"
        >
          New claim
        </a>
      </div>

      {isLoading && <ClaimsListSkeleton />}

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          Unable to load claims. <button onClick={() => refetch()} className="underline">Retry</button>
        </div>
      )}

      {!isLoading && !error && claims.length === 0 && (
        <EmptyState
          title="No claims yet"
          description="Submit your first claim in just a few steps."
          actionLabel="Submit a claim"
          actionHref="/claims/new"
        />
      )}

      <div className="space-y-3">
        {claims.map((claim) => (
          <ClaimCard key={claim.id} claim={claim} />
        ))}
      </div>
    </div>
  );
}
