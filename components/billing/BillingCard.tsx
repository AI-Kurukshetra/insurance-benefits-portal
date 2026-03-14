import type { BillingRecord, BillingStatus } from "../../lib/types";
import { formatCurrency, formatDate } from "../../lib/utils";

const STATUS_STYLES: Record<BillingStatus, { color: string; bg: string }> = {
  paid: { color: "#16a34a", bg: "#f0fdf4" },
  pending: { color: "#f59e0b", bg: "#fffbeb" },
  overdue: { color: "#dc2626", bg: "#fef2f2" },
  waived: { color: "#64748b", bg: "#f1f5f9" },
};

export default function BillingCard({ record }: { record: BillingRecord }) {
  const style = STATUS_STYLES[record.status] ?? STATUS_STYLES.pending;
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-slate-400">Invoice {record.invoice_number}</p>
          <h3 className="text-sm font-semibold text-slate-900">
            {formatDate(record.billing_period_start)} - {formatDate(record.billing_period_end)}
          </h3>
        </div>
        <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ color: style.color, backgroundColor: style.bg }}>
          {record.status}
        </span>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
        <span>Amount due: {formatCurrency(record.amount_due)}</span>
        <span>Paid: {formatCurrency(record.amount_paid)}</span>
        <span>Due {formatDate(record.due_date)}</span>
      </div>
    </div>
  );
}
