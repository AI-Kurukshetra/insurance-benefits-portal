import Link from "next/link";
import { ArrowRight, Clock3, Shield, Sparkles, Users } from "lucide-react";
import type { PlanCardProps } from "../../lib/types";
import { formatCurrency, getPlanTypeConfig } from "../../lib/utils";

export default function PlanCard({ plan, ctaLabel = "View details", onSelect }: PlanCardProps) {
  const typeConfig = getPlanTypeConfig(plan.type);
  const summary =
    plan.short_description ||
    plan.description ||
    "Coverage with predictable monthly pricing, provider access, and member support.";
  const highlights = Array.isArray(plan.highlights) ? plan.highlights.filter(Boolean).slice(0, 3) : [];
  const deductibleLabel = plan.deductible && plan.deductible > 0 ? formatCurrency(plan.deductible) : "No deductible";
  const waitingPeriodLabel =
    plan.waiting_period_days && plan.waiting_period_days > 0 ? `${plan.waiting_period_days} day wait` : "No waiting period";
  const networkLabel =
    plan.network_size && plan.network_size > 0 ? `${plan.network_size.toLocaleString()} providers` : plan.coverage_network || "Provider network";
  const familyPremium = formatCurrency(plan.premium_family ?? plan.premium_individual);
  const highlightItems = highlights.length > 0 ? highlights : ["Trusted providers", "Clear plan benefits"];

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
      <div
        className="relative overflow-hidden p-5 text-white"
        style={{
          background: `radial-gradient(circle at top right, ${typeConfig.color}55 0%, transparent 35%), linear-gradient(135deg, #0f172a 0%, #111827 58%, #1e293b 100%)`,
        }}
      >
        <div className="relative">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/12 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/90">
                {typeConfig.label}
              </span>
              {plan.is_featured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/12 px-3 py-1 text-[11px] font-semibold text-white/90">
                  <Sparkles className="h-3.5 w-3.5" />
                  Featured
                </span>
              )}
            </div>
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium capitalize text-white/90 backdrop-blur-sm">
              {plan.tier}
            </span>
          </div>

          <h3 className="mt-4 text-xl font-semibold tracking-tight text-white">{plan.name}</h3>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-200">{summary}</p>

          <div className="mt-6 flex items-end justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-white/60">Monthly premium</p>
              <p className="mt-2 text-3xl font-semibold text-white">{formatCurrency(plan.premium_individual)}</p>
              <p className="mt-1 text-xs text-white/70">Individual coverage</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
              <p className="text-[11px] uppercase tracking-[0.18em] text-white/60">Network</p>
              <p className="mt-1 text-sm font-medium text-white">{networkLabel}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              <Shield className="h-3.5 w-3.5 text-sky-600" />
              Deductible
            </p>
            <p className="mt-2 text-sm font-semibold text-slate-900">{deductibleLabel}</p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              <Users className="h-3.5 w-3.5 text-sky-600" />
              Family
            </p>
            <p className="mt-2 text-sm font-semibold text-slate-900">{familyPremium}</p>
          </div>
          <div className="col-span-2 rounded-2xl border border-slate-100 bg-slate-50 p-3">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              <Clock3 className="h-3.5 w-3.5 text-sky-600" />
              Start and access
            </p>
            <p className="mt-2 text-sm font-semibold text-slate-900">{waitingPeriodLabel}</p>
            <p className="mt-1 text-xs text-slate-500">{plan.coverage_network || "Coverage details available in the plan summary."}</p>
          </div>
        </div>

        <div className="mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Highlights</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {highlightItems.map((highlight) => (
              <span
                key={highlight}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600"
              >
                {highlight}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-auto pt-5">
          {onSelect ? (
            <button
              onClick={() => onSelect(plan)}
              className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              {ctaLabel}
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </button>
          ) : (
            <Link
              href={`/plans/${plan.slug}`}
              className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              {ctaLabel}
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
