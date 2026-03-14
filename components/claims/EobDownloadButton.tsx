"use client";

import { Download } from "lucide-react";
import { jsPDF } from "jspdf";
import type { ClaimWithDetails } from "../../lib/types";
import { formatCurrency, formatDate } from "../../lib/utils";

export default function EobDownloadButton({ claim }: { claim: ClaimWithDetails }) {
  const handleDownload = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Explanation of Benefits", 20, 20);
    doc.setFontSize(11);
    doc.text(`Claim: ${claim.claim_number}`, 20, 32);
    doc.text(`Member: ${claim.member_id}`, 20, 40);
    doc.text(`Service date: ${formatDate(claim.service_date)}`, 20, 48);
    doc.text(`Status: ${claim.status}`, 20, 56);
    doc.text(`Amount billed: ${formatCurrency(claim.amount_billed)}`, 20, 64);
    doc.text(`Amount covered: ${formatCurrency(claim.amount_covered ?? 0)}`, 20, 72);
    doc.text(`Member responsibility: ${formatCurrency(claim.member_liability ?? 0)}`, 20, 80);
    doc.text(`Plan: ${claim.plan?.name ?? claim.plan_type}`, 20, 88);
    doc.text("Thank you for using BeamCare.", 20, 104);
    doc.save(`EOB-${claim.claim_number}.pdf`);
  };

  return (
    <button
      onClick={handleDownload}
      className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-600"
    >
      <Download className="h-3.5 w-3.5" />
      Download EOB
    </button>
  );
}
