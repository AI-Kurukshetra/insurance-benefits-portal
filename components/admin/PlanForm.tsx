import { BENEFIT_TIERS, PLAN_TYPES } from "../../lib/constants";
import type { Plan } from "../../lib/types";

interface PlanFormProps {
  action: (formData: FormData) => void;
  initial?: Partial<Plan>;
  submitLabel: string;
}

export default function PlanForm({ action, initial, submitLabel }: PlanFormProps) {
  return (
    <form action={action} className="grid gap-4 md:grid-cols-2">
      <input name="name" defaultValue={initial?.name ?? ""} className="rounded-lg border border-slate-200 px-3 py-2" placeholder="Plan name" required />
      <select name="type" defaultValue={initial?.type ?? "dental"} className="rounded-lg border border-slate-200 px-3 py-2">
        {PLAN_TYPES.map((type) => (
          <option key={type.type} value={type.type}>{type.label}</option>
        ))}
      </select>
      <select name="tier" defaultValue={initial?.tier ?? "basic"} className="rounded-lg border border-slate-200 px-3 py-2">
        {BENEFIT_TIERS.map((tier) => (
          <option key={tier} value={tier}>{tier}</option>
        ))}
      </select>
      <input name="coverage_network" defaultValue={initial?.coverage_network ?? ""} className="rounded-lg border border-slate-200 px-3 py-2" placeholder="Coverage network" required />
      <input name="short_description" defaultValue={initial?.short_description ?? ""} className="rounded-lg border border-slate-200 px-3 py-2 md:col-span-2" placeholder="Short description" required />
      <textarea name="description" defaultValue={initial?.description ?? ""} className="rounded-lg border border-slate-200 px-3 py-2 md:col-span-2" placeholder="Description" rows={3} required />
      <input name="premium_individual" type="number" step="0.01" defaultValue={initial?.premium_individual ?? 0} className="rounded-lg border border-slate-200 px-3 py-2" placeholder="Premium (Individual)" />
      <input name="premium_family" type="number" step="0.01" defaultValue={initial?.premium_family ?? 0} className="rounded-lg border border-slate-200 px-3 py-2" placeholder="Premium (Family)" />
      <input name="deductible" type="number" step="0.01" defaultValue={initial?.deductible ?? 0} className="rounded-lg border border-slate-200 px-3 py-2" placeholder="Deductible" />
      <input name="out_of_pocket_max" type="number" step="0.01" defaultValue={initial?.out_of_pocket_max ?? 0} className="rounded-lg border border-slate-200 px-3 py-2" placeholder="Out of pocket max" />
      <input name="max_coverage" type="number" step="0.01" defaultValue={initial?.max_coverage ?? 0} className="rounded-lg border border-slate-200 px-3 py-2" placeholder="Max coverage" />
      <input name="highlights" defaultValue={initial?.highlights?.join("|") ?? ""} className="rounded-lg border border-slate-200 px-3 py-2 md:col-span-2" placeholder="Highlights (pipe separated)" />
      <input name="tags" defaultValue={initial?.tags?.join(", ") ?? ""} className="rounded-lg border border-slate-200 px-3 py-2 md:col-span-2" placeholder="Tags (comma separated)" />
      <input name="recommendation_score" type="number" defaultValue={initial?.recommendation_score ?? 0} className="rounded-lg border border-slate-200 px-3 py-2" placeholder="Recommendation score" />
      <label className="flex items-center gap-2 text-xs text-slate-600">
        <input name="is_active" type="checkbox" defaultChecked={initial?.is_active ?? true} />
        Active
      </label>
      <label className="flex items-center gap-2 text-xs text-slate-600">
        <input name="is_featured" type="checkbox" defaultChecked={initial?.is_featured ?? false} />
        Featured
      </label>
      {initial?.id && <input type="hidden" name="id" value={initial.id} />}
      <button className="md:col-span-2 rounded-full bg-sky-500 px-4 py-2 text-sm text-white">{submitLabel}</button>
    </form>
  );
}
