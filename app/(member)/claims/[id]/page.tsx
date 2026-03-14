"use client";

import ClaimReceiptsList from "../../../../components/claims/ClaimReceiptsList";
import ClaimTimeline from "../../../../components/claims/ClaimTimeline";
import EobDownloadButton from "../../../../components/claims/EobDownloadButton";
import { ClaimsListSkeleton } from "../../../../components/shared/Skeletons";
import { useClaim } from "../../../../hooks/useClaims";
import { useUploadReceipt } from "../../../../hooks/useReceipts";
import { formatCurrency, formatDate } from "../../../../lib/utils";

export default function ClaimDetailPage({ params }: { params: { id: string } }) {
  const { data, isLoading, error, refetch } = useClaim(params.id);
  const claim = data?.data;
  const { mutateAsync: uploadReceipt, isPending } = useUploadReceipt();

  const handleUpload = async (file: File) => {
    if (!claim) return;
    await uploadReceipt({ claimId: claim.id, file });
  };

  if (isLoading) {
    return <ClaimsListSkeleton />;
  }

  if (error || !claim) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
        Unable to load claim details. <button onClick={() => refetch()} className="underline">Retry</button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-400">Claim</p>
          <h1 className="text-2xl font-semibold text-slate-900">{claim.claim_number}</h1>
          <p className="mt-1 text-sm text-slate-500">Submitted {formatDate(claim.created_at)}</p>
        </div>
        <EobDownloadButton claim={claim} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <p className="text-xs text-slate-400">Status</p>
          <p className="text-lg font-semibold text-slate-900">{claim.status.replace("_", " ")}</p>
          <p className="mt-2 text-sm text-slate-600">Estimated decision {claim.estimated_decision_date ?? "in 2-3 business days"}.</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <p className="text-xs text-slate-400">Amount covered</p>
          <p className="text-lg font-semibold text-slate-900">{formatCurrency(claim.amount_covered ?? 0)}</p>
          <p className="mt-2 text-sm text-slate-600">
            Member responsibility: {formatCurrency(claim.member_liability ?? 0)}
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold text-slate-900">Claim timeline</h2>
          <div className="mt-4">
            <ClaimTimeline status={claim.status} />
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-slate-900">What to expect</h2>
          <ul className="mt-3 list-disc pl-5 text-sm text-slate-600">
            <li>We review supporting documents within 2-5 business days.</li>
            <li>You will receive a notification when the status changes.</li>
            <li>Payments are issued to your provider if approved.</li>
          </ul>
        </div>
      </div>

      {claim.status === "rejected" && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
          <h2 className="text-lg font-semibold text-rose-700">Claim needs attention</h2>
          <p className="mt-2 text-sm text-rose-700">
            {claim.rejection_reason ?? "We need additional documentation to complete your claim."}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href="/support" className="rounded-full bg-rose-600 px-4 py-2 text-xs text-white">Contact support</a>
            <button className="rounded-full border border-rose-300 px-4 py-2 text-xs text-rose-700">Start appeal</button>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <ClaimReceiptsList receipts={claim.receipts ?? []} onUpload={handleUpload} isUploading={isPending} />
      </div>
    </div>
  );
}
