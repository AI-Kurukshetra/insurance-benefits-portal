import PlanForm from "@/components/admin/PlanForm";
import { createPlanAction } from "@/actions/plan.actions";

export default function AdminNewPlanPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Create Plan</h1>
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <PlanForm action={createPlanAction} submitLabel="Save plan" />
      </div>
    </div>
  );
}

