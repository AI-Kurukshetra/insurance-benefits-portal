import ClaimWizard from "@/components/claims/ClaimWizard";

export default function NewClaimPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Submit a Claim</h1>
      <ClaimWizard />
    </div>
  );
}

