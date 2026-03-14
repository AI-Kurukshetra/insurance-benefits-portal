"use client";

import { Gift } from "lucide-react";
import type { WellnessPerk } from "../../lib/types";

export default function WellnessPerkCard({ perk, onClaim }: { perk: WellnessPerk; onClaim?: (perk: WellnessPerk) => void }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{perk.title}</h3>
          <p className="text-xs text-slate-500">{perk.perk_type}</p>
        </div>
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500">
          <Gift className="h-4 w-4" />
        </div>
      </div>
      <p className="mt-3 text-xs text-slate-500">Status: {perk.status}</p>
      {onClaim && perk.status === "available" && (
        <button
          onClick={() => onClaim(perk)}
          className="mt-3 rounded-full bg-sky-500 px-3 py-1 text-xs text-white"
        >
          Claim
        </button>
      )}
    </div>
  );
}
