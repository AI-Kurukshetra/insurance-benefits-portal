"use client";

import { usePlans } from "../../../../hooks/usePlans";
import { PlanGridSkeleton } from "../../../../components/shared/Skeletons";
import { formatCurrency } from "../../../../lib/utils";
import type { Plan } from "../../../../lib/types";

function byTier(tier: string, plans: Plan[]) {
  return plans.find((plan) => plan.tier === tier);
}

export default function ComparePlansPage() {
  const { data, isLoading, error, refetch } = usePlans({ active: true });
  const plans = data?.data ?? [];
  const basic = byTier("basic", plans);
  const standard = byTier("standard", plans);
  const premium = byTier("premium", plans);

  const rows = [
    {
      feature: "Monthly premium (individual)",
      basic: basic ? formatCurrency(basic.premium_individual) : "-",
      standard: standard ? formatCurrency(standard.premium_individual) : "-",
      premium: premium ? formatCurrency(premium.premium_individual) : "-",
    },
    {
      feature: "Deductible",
      basic: basic ? formatCurrency(basic.deductible ?? 0) : "-",
      standard: standard ? formatCurrency(standard.deductible ?? 0) : "-",
      premium: premium ? formatCurrency(premium.deductible ?? 0) : "-",
    },
    {
      feature: "Out of pocket max",
      basic: basic ? formatCurrency(basic.out_of_pocket_max ?? 0) : "-",
      standard: standard ? formatCurrency(standard.out_of_pocket_max ?? 0) : "-",
      premium: premium ? formatCurrency(premium.out_of_pocket_max ?? 0) : "-",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-3xl font-semibold text-slate-900">Compare Plans</h1>
      <p className="mt-2 text-slate-600">Line up coverage and costs to make the right call.</p>

      {isLoading && <PlanGridSkeleton />}

      {error && (
        <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          Unable to load plans. <button onClick={() => refetch()} className="underline">Retry</button>
        </div>
      )}

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Feature</th>
              <th className="px-4 py-3">Basic</th>
              <th className="px-4 py-3">Standard</th>
              <th className="px-4 py-3">Premium</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.feature} className="border-t border-slate-200">
                <td className="px-4 py-3 font-medium text-slate-900">{row.feature}</td>
                <td className="px-4 py-3 text-slate-600">{row.basic}</td>
                <td className="px-4 py-3 text-slate-600">{row.standard}</td>
                <td className="px-4 py-3 text-slate-600">{row.premium}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}