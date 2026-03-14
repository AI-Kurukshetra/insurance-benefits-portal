import { CheckCircle2 } from "lucide-react";
import { CLAIM_STATUSES } from "../../lib/constants";
import type { ClaimStatus } from "../../lib/types";
import { getClaimStatusConfig } from "../../lib/utils";

export default function ClaimTimeline({ status }: { status: ClaimStatus }) {
  const currentStep = getClaimStatusConfig(status).step;

  return (
    <div className="space-y-4" data-testid="claim-timeline">
      {CLAIM_STATUSES.map((item) => {
        const active = item.step <= currentStep;
        return (
          <div key={item.status} className="flex items-start gap-3">
            <div
              className="mt-1 flex h-7 w-7 items-center justify-center rounded-full"
              style={{ backgroundColor: active ? item.bgColor : "#e2e8f0", color: active ? item.color : "#94a3b8" }}
            >
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">{item.label}</p>
              <p className="text-xs text-slate-500">{item.description}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
