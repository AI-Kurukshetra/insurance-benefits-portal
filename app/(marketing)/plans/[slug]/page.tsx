"use client";

import Link from "next/link";
import { ArrowLeft, BadgeDollarSign, Clock3, FileText, Shield, Sparkles, Users } from "lucide-react";
import { PlanCardSkeleton } from "@/components/shared/Skeletons";
import { usePlans } from "@/hooks/usePlans";
import { formatCurrency, getPlanTypeConfig } from "@/lib/utils";

function fallbackDescription(summary?: string | null) {
  return summary || "This plan gives members predictable pricing, clear benefits, and support across covered services.";
}

export default function PlanDetailPage({ params }: { params: { slug: string } }) {
  const { data, isLoading, error, refetch } = usePlans({ active: true });
  const plan = data?.data.find((item) => item.slug === params.slug);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <PlanCardSkeleton />
      </div>
    );
  }

  if (error || !plan) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          Unable to load plan details. <button onClick={() => refetch()} className="underline">Retry</button>
        </div>
      </div>
    );
  }

  const typeConfig = getPlanTypeConfig(plan.type);
  const highlights = plan.highlights?.length ? plan.highlights : ["Trusted provider access", "Clear monthly pricing", "Member support included"];
  const deductibleLabel = plan.deductible && plan.deductible > 0 ? formatCurrency(plan.deductible) : "No deductible";
  const oopLabel = plan.out_of_pocket_max && plan.out_of_pocket_max > 0 ? formatCurrency(plan.out_of_pocket_max) : "Included in plan design";
  const maxCoverageLabel = plan.max_coverage && plan.max_coverage > 0 ? formatCurrency(plan.max_coverage) : "Varies by covered service";
  const waitingPeriodLabel = plan.waiting_period_days && plan.waiting_period_days > 0 ? `${plan.waiting_period_days} days` : "No waiting period";
  const networkLabel = plan.network_size && plan.network_size > 0 ? `${plan.network_size.toLocaleString()} providers` : plan.coverage_network || "National network";

  return (
    <div className="mx-auto max-w-6xl px-4 pb-12 pt-6">
      <section
        className="overflow-hidden rounded-[32px] border border-slate-200 px-6 py-8 text-white shadow-lg sm:px-8"
        style={{
          background: `radial-gradient(circle at top right, ${typeConfig.color}40 0%, transparent 30%), linear-gradient(135deg, #0f172a 0%, #162033 52%, #1e293b 100%)`,
        }}
      >
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <Link href="/plans" className="inline-flex items-center gap-2 text-sm font-medium text-slate-200 transition hover:text-white">
              <ArrowLeft className="h-4 w-4" />
              Back to plans
            </Link>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/12 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/90">
                {typeConfig.label}
              </span>
              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium capitalize text-white/90">
                {plan.tier}
              </span>
              {plan.is_featured ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/12 px-3 py-1 text-[11px] font-semibold text-white/90">
                  <Sparkles className="h-3.5 w-3.5" />
                  Featured plan
                </span>
              ) : null}
            </div>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white">{plan.name}</h1>
            <p className="mt-3 text-base leading-7 text-slate-300">{fallbackDescription(plan.description || plan.short_description)}</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-sm">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-300">Individual</p>
              <p className="mt-2 text-2xl font-semibold text-white">{formatCurrency(plan.premium_individual)}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-sm">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-300">Family</p>
              <p className="mt-2 text-2xl font-semibold text-white">{formatCurrency(plan.premium_family)}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-sm">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-300">Waiting</p>
              <p className="mt-2 text-sm font-semibold text-white">{waitingPeriodLabel}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-sm">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-300">Network</p>
              <p className="mt-2 text-sm font-semibold text-white">{networkLabel}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_0.9fr]">
        <section className="space-y-6">
          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">Coverage summary</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">{fallbackDescription(plan.short_description || plan.description)}</p>

            <div className="mt-5 flex flex-wrap gap-2">
              {highlights.map((item) => (
                <span key={item} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700">
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">Plan details</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  <Shield className="h-4 w-4 text-sky-600" /> Deductible
                </p>
                <p className="mt-2 text-lg font-semibold text-slate-900">{deductibleLabel}</p>
                <p className="mt-1 text-xs text-slate-500">Annual member responsibility before eligible benefits apply.</p>
              </div>
              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  <BadgeDollarSign className="h-4 w-4 text-sky-600" /> Out of pocket max
                </p>
                <p className="mt-2 text-lg font-semibold text-slate-900">{oopLabel}</p>
                <p className="mt-1 text-xs text-slate-500">Cap on covered member costs during the plan year.</p>
              </div>
              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  <Users className="h-4 w-4 text-sky-600" /> Provider access
                </p>
                <p className="mt-2 text-lg font-semibold text-slate-900">{networkLabel}</p>
                <p className="mt-1 text-xs text-slate-500">Access based on the active coverage network and location.</p>
              </div>
              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  <Clock3 className="h-4 w-4 text-sky-600" /> Maximum coverage
                </p>
                <p className="mt-2 text-lg font-semibold text-slate-900">{maxCoverageLabel}</p>
                <p className="mt-1 text-xs text-slate-500">Maximum annual payout or allowance defined by the plan.</p>
              </div>
            </div>
          </div>
        </section>

        <aside className="space-y-6">
          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-600">Monthly pricing</p>
            <div className="mt-4 space-y-4">
              <div className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3">
                <span className="text-sm text-slate-600">Individual</span>
                <span className="text-lg font-semibold text-slate-900">{formatCurrency(plan.premium_individual)}</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3">
                <span className="text-sm text-slate-600">Family</span>
                <span className="text-lg font-semibold text-slate-900">{formatCurrency(plan.premium_family)}</span>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Coverage network</p>
              <p className="mt-2 text-sm font-semibold text-slate-900">{plan.coverage_network || "BeamCare network"}</p>
              <p className="mt-1 text-xs text-slate-500">Use the provider directory to confirm in-network availability.</p>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <Link href="/plans" className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800">
                Choose this plan
              </Link>
              <Link href="/providers" className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                Find providers
              </Link>
            </div>
          </div>

          {plan.document_url ? (
            <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-600">Plan document</p>
              <p className="mt-3 text-sm text-slate-600">Open the coverage file for policy wording, exclusions, and plan terms.</p>
              <a href={plan.document_url} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                <FileText className="h-4 w-4" />
                {plan.document_name || "Open document"}
              </a>
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
