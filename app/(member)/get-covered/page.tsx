"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import ConfettiBurst from "@/components/shared/ConfettiBurst";
import { PlanGridSkeleton } from "@/components/shared/Skeletons";
import PlanCard from "@/components/plans/PlanCard";
import { useCreateEnrollment } from "@/hooks/useEnrollments";
import { usePlans } from "@/hooks/usePlans";
import { COVERAGE_TYPE_OPTIONS } from "@/lib/constants";
import type { CoverageType } from "@/lib/types";

export default function GetCoveredPage() {
  const { data, isLoading, error, refetch } = usePlans({ active: true });
  const plans = data?.data ?? [];
  const { mutateAsync: createEnrollment, isPending } = useCreateEnrollment();
  const [step, setStep] = useState(0);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [coverageType, setCoverageType] = useState<CoverageType>("individual");
  const [confetti, setConfetti] = useState(false);

  const selectedPlan = useMemo(() => plans.find((plan) => plan.id === selectedPlanId), [plans, selectedPlanId]);

  const handleEnroll = async () => {
    if (!selectedPlanId) return;
    try {
      await createEnrollment({ plan_id: selectedPlanId, coverage_type: coverageType });
      setConfetti(true);
      toast.success("Enrollment complete. You're covered!");
    } catch (err) {
      toast.error("Unable to enroll. Please try again.");
    }
  };

  return (
    <div className="space-y-6">
      <ConfettiBurst trigger={confetti} />
      <h1 className="text-2xl font-semibold text-slate-900">Get Covered</h1>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex items-center gap-2 text-xs text-slate-400">
          <span className={`rounded-full px-2 py-1 ${step >= 0 ? "bg-sky-100 text-sky-700" : "bg-slate-100"}`}>1</span>
          <span>Select plan</span>
          <span className={`rounded-full px-2 py-1 ${step >= 1 ? "bg-sky-100 text-sky-700" : "bg-slate-100"}`}>2</span>
          <span>Coverage</span>
          <span className={`rounded-full px-2 py-1 ${step >= 2 ? "bg-sky-100 text-sky-700" : "bg-slate-100"}`}>3</span>
          <span>Confirm</span>
        </div>

        {isLoading && <PlanGridSkeleton />}
        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            Unable to load plans. <button onClick={() => refetch()} className="underline">Retry</button>
          </div>
        )}

        {!isLoading && !error && step === 0 && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 animate-[stepEnter_0.35s_ease]">
            {plans.map((plan) => (
              <div key={plan.id} className={selectedPlanId === plan.id ? "ring-2 ring-sky-400 rounded-2xl" : ""}>
                <PlanCard plan={plan} ctaLabel="Select" onSelect={() => setSelectedPlanId(plan.id)} />
              </div>
            ))}
          </div>
        )}

        {!isLoading && !error && step === 1 && (
          <div className="animate-[stepEnter_0.35s_ease]">
            <h2 className="text-lg font-semibold text-slate-900">Choose coverage type</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {COVERAGE_TYPE_OPTIONS.map((option) => (
                <label key={option.value} className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3">
                  <input
                    type="radio"
                    name="coverage"
                    value={option.value}
                    checked={coverageType === option.value}
                    onChange={() => setCoverageType(option.value)}
                  />
                  <span className="text-sm text-slate-700">{option.label}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {!isLoading && !error && step === 2 && (
          <div className="animate-[stepEnter_0.35s_ease]">
            <h2 className="text-lg font-semibold text-slate-900">Confirm enrollment</h2>
            <div className="mt-4 rounded-xl border border-slate-200 p-4">
              <p className="text-sm text-slate-600">Plan: {selectedPlan?.name}</p>
              <p className="text-sm text-slate-600">Coverage: {coverageType}</p>
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setStep((prev) => Math.max(prev - 1, 0))}
            disabled={step === 0}
            className="rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-600 disabled:opacity-50"
          >
            Back
          </button>
          {step < 2 ? (
            <button
              type="button"
              onClick={() => setStep((prev) => Math.min(prev + 1, 2))}
              disabled={step === 0 && !selectedPlanId}
              className="rounded-full bg-sky-500 px-4 py-2 text-sm text-white disabled:opacity-60"
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              onClick={handleEnroll}
              disabled={isPending}
              className="rounded-full bg-sky-600 px-4 py-2 text-sm text-white disabled:opacity-60"
            >
              {isPending ? "Enrolling…" : "Enroll now"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}


