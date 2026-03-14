"use client";

import { useState } from "react";
import { toast } from "sonner";
import { PlanGridSkeleton } from "@/components/shared/Skeletons";
import { usePlan, useUpdatePlan } from "@/hooks/usePlan";
import type { PlanFormValues } from "@/lib/types";

export default function AdminPlanDetailPage({ params }: { params: { id: string } }) {
  const { data, isLoading, error, refetch } = usePlan(params.id);
  const { mutateAsync: updatePlan, isPending } = useUpdatePlan();
  const plan = data?.data;
  const [formState, setFormState] = useState<Partial<PlanFormValues>>({});

  const handleChange = (name: keyof PlanFormValues, value: PlanFormValues[keyof PlanFormValues]) => {
    setFormState((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!plan) return;
    try {
      await updatePlan({ id: plan.id, payload: formState });
      toast.success("Plan updated");
    } catch (err) {
      toast.error("Unable to update plan");
    }
  };

  if (isLoading) return <PlanGridSkeleton />;

  if (error || !plan) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
        Unable to load plan. <button onClick={() => refetch()} className="underline">Retry</button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Edit Plan</h1>
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
          <input
            className="rounded-lg border border-slate-200 px-3 py-2"
            defaultValue={plan.name}
            onChange={(e) => handleChange("name", e.target.value)}
            placeholder="Plan name"
          />
          <input
            className="rounded-lg border border-slate-200 px-3 py-2"
            defaultValue={plan.coverage_network}
            onChange={(e) => handleChange("coverage_network", e.target.value)}
            placeholder="Coverage network"
          />
          <input
            className="rounded-lg border border-slate-200 px-3 py-2"
            defaultValue={plan.premium_individual}
            onChange={(e) => handleChange("premium_individual", Number(e.target.value))}
            placeholder="Premium (Individual)"
          />
          <input
            className="rounded-lg border border-slate-200 px-3 py-2"
            defaultValue={plan.premium_family}
            onChange={(e) => handleChange("premium_family", Number(e.target.value))}
            placeholder="Premium (Family)"
          />
          <textarea
            className="rounded-lg border border-slate-200 px-3 py-2 md:col-span-2"
            defaultValue={plan.description ?? ""}
            onChange={(e) => handleChange("description", e.target.value)}
            placeholder="Description"
            rows={3}
          />
          <label className="flex items-center gap-2 text-xs text-slate-600">
            <input
              type="checkbox"
              defaultChecked={plan.is_active}
              onChange={(e) => handleChange("is_active", e.target.checked)}
            />
            Active
          </label>
          <label className="flex items-center gap-2 text-xs text-slate-600">
            <input
              type="checkbox"
              defaultChecked={plan.is_featured}
              onChange={(e) => handleChange("is_featured", e.target.checked)}
            />
            Featured
          </label>
          <button className="md:col-span-2 rounded-full bg-sky-500 px-4 py-2 text-sm text-white">
            {isPending ? "Saving…" : "Save changes"}
          </button>
        </form>
      </div>
    </div>
  );
}

