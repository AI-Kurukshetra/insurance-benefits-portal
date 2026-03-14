import { reviewClaimAction } from "@/actions/claim.actions";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function AdminClaimDetailPage({ params }: { params: { id: string } }) {
  const supabase = createSupabaseServerClient();
  const { data: claim } = await supabase
    .from("claims")
    .select("*, plan:plans(*), receipts:claim_receipts(*)")
    .eq("id", params.id)
    .single();

  if (!claim) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
        Claim not found.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Claim {claim.claim_number}</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <p className="text-xs text-slate-400">Member</p>
          <p className="text-sm text-slate-700">{claim.member_id}</p>
          <p className="mt-2 text-xs text-slate-400">Service date</p>
          <p className="text-sm text-slate-700">{formatDate(claim.service_date)}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <p className="text-xs text-slate-400">Amount billed</p>
          <p className="text-lg font-semibold text-slate-900">{formatCurrency(claim.amount_billed)}</p>
          <p className="mt-2 text-xs text-slate-400">Status</p>
          <p className="text-sm text-slate-700">{claim.status}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Review</h2>
        <form action={async (formData) => { await reviewClaimAction(formData); }} className="mt-4 grid gap-4 md:grid-cols-2">
          <input type="hidden" name="claim_id" value={claim.id} />
          <select name="status" defaultValue={claim.status} className="rounded-lg border border-slate-200 px-3 py-2">
            <option value="received">Received</option>
            <option value="in_review">In review</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="paid">Paid</option>
            <option value="appealed">Appealed</option>
          </select>
          <input name="admin_notes" className="rounded-lg border border-slate-200 px-3 py-2" placeholder="Admin notes" />
          <input name="rejection_reason" className="rounded-lg border border-slate-200 px-3 py-2 md:col-span-2" placeholder="Rejection reason" />
          <button className="md:col-span-2 rounded-full bg-sky-500 px-4 py-2 text-sm text-white">Save review</button>
        </form>
      </div>
    </div>
  );
}


