"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, LogOut, Search, ShieldCheck, UserCircle2 } from "lucide-react";
import { toast } from "sonner";
import PlanCard from "../../../components/plans/PlanCard";
import type { Plan, CoverageType } from "../../../lib/types";
import Modal from "../../../components/ui/Modal";
import { usePlans } from "../../../hooks/usePlans";
import { useCreateEnrollment, useEnrollments } from "../../../hooks/useEnrollments";
import { useUser } from "../../../components/shared/UserContext";
import { useMemo, useState } from "react";
import { COVERAGE_TYPE_OPTIONS } from "../../../lib/constants";
import { formatCurrency } from "../../../lib/utils";

const demoTimestamp = new Date().toISOString();
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const fallbackPlans: Plan[] = [
  {
    id: "demo-dental-essential",
    name: "Dental Essential",
    slug: "dental-essential",
    tier: "basic",
    type: "dental",
    description: "Affordable preventive dental coverage for cleanings, exams, and common restorative care.",
    short_description: "Preventive dental care with low monthly premiums.",
    premium_individual: 19.99,
    premium_family: 49.99,
    coverage_network: "BeamCare Dental Network",
    coverage_details: {},
    highlights: ["2 annual cleanings", "Low copays", "Nationwide dentists"],
    duration_months: 12,
    waiting_period_days: 0,
    max_coverage: 1500,
    deductible: 50,
    out_of_pocket_max: 1000,
    network_size: 1200,
    document_url: null,
    document_name: null,
    is_active: true,
    is_featured: true,
    sort_order: 1,
    tags: ["dental", "preventive"],
    recommendation_score: 75,
    created_by: null,
    created_at: demoTimestamp,
    updated_at: demoTimestamp,
  },
  {
    id: "demo-vision-360",
    name: "Vision 360",
    slug: "vision-360",
    tier: "standard",
    type: "vision",
    description: "Balanced vision coverage for annual exams, frames, contacts, and lens upgrades.",
    short_description: "Coverage for exams, lenses, and contact benefits.",
    premium_individual: 24.99,
    premium_family: 64.99,
    coverage_network: "Vision Select Network",
    coverage_details: {},
    highlights: ["Annual eye exam", "Frame allowance", "Contact lens credit"],
    duration_months: 12,
    waiting_period_days: 0,
    max_coverage: 900,
    deductible: 0,
    out_of_pocket_max: 600,
    network_size: 2200,
    document_url: null,
    document_name: null,
    is_active: true,
    is_featured: false,
    sort_order: 2,
    tags: ["vision", "family"],
    recommendation_score: 82,
    created_by: null,
    created_at: demoTimestamp,
    updated_at: demoTimestamp,
  },
  {
    id: "demo-life-secure",
    name: "Life Secure 50K",
    slug: "life-secure-50k",
    tier: "standard",
    type: "life",
    description: "Term life coverage designed to help protect your family from unexpected loss.",
    short_description: "Simple life coverage with fast enrollment.",
    premium_individual: 17.5,
    premium_family: 29.5,
    coverage_network: "Direct enrollment coverage",
    coverage_details: {},
    highlights: ["$50,000 benefit", "Easy enrollment", "Family protection"],
    duration_months: 12,
    waiting_period_days: 0,
    max_coverage: 50000,
    deductible: 0,
    out_of_pocket_max: 0,
    network_size: 0,
    document_url: null,
    document_name: null,
    is_active: true,
    is_featured: false,
    sort_order: 3,
    tags: ["life", "security"],
    recommendation_score: 78,
    created_by: null,
    created_at: demoTimestamp,
    updated_at: demoTimestamp,
  },
  {
    id: "demo-accident-guard",
    name: "Accident Guard",
    slug: "accident-guard",
    tier: "premium",
    type: "accident",
    description: "Cash benefits for accidental injuries, ER visits, ambulance services, and follow-up care.",
    short_description: "Extra protection for unexpected injuries and visits.",
    premium_individual: 21,
    premium_family: 54,
    coverage_network: "Open provider access",
    coverage_details: {},
    highlights: ["ER benefit", "Ambulance support", "Follow-up coverage"],
    duration_months: 12,
    waiting_period_days: 1,
    max_coverage: 10000,
    deductible: 0,
    out_of_pocket_max: 0,
    network_size: 0,
    document_url: null,
    document_name: null,
    is_active: true,
    is_featured: true,
    sort_order: 4,
    tags: ["accident", "protection"],
    recommendation_score: 84,
    created_by: null,
    created_at: demoTimestamp,
    updated_at: demoTimestamp,
  },
  {
    id: "demo-critical-support",
    name: "Critical Support",
    slug: "critical-support",
    tier: "premium",
    type: "critical_illness",
    description: "Lump-sum support designed for major medical events and recovery costs.",
    short_description: "Financial support for serious health diagnoses.",
    premium_individual: 28.99,
    premium_family: 72.99,
    coverage_network: "Direct benefit payout",
    coverage_details: {},
    highlights: ["Lump-sum benefit", "Fast claim support", "Recovery flexibility"],
    duration_months: 12,
    waiting_period_days: 14,
    max_coverage: 25000,
    deductible: 0,
    out_of_pocket_max: 0,
    network_size: 0,
    document_url: null,
    document_name: null,
    is_active: true,
    is_featured: false,
    sort_order: 5,
    tags: ["critical", "cash benefit"],
    recommendation_score: 87,
    created_by: null,
    created_at: demoTimestamp,
    updated_at: demoTimestamp,
  },
  {
    id: "demo-supplemental-flex",
    name: "Supplemental Flex",
    slug: "supplemental-flex",
    tier: "standard",
    type: "supplemental",
    description: "Flexible extra coverage to help with copays, wellness, and day-to-day benefit gaps.",
    short_description: "Supplemental support for everyday healthcare costs.",
    premium_individual: 14.99,
    premium_family: 39.99,
    coverage_network: "Broad member support network",
    coverage_details: {},
    highlights: ["Gap protection", "Wellness support", "Simple claims"],
    duration_months: 12,
    waiting_period_days: 0,
    max_coverage: 5000,
    deductible: 0,
    out_of_pocket_max: 0,
    network_size: 1800,
    document_url: null,
    document_name: null,
    is_active: true,
    is_featured: false,
    sort_order: 6,
    tags: ["supplemental", "budget"],
    recommendation_score: 73,
    created_by: null,
    created_at: demoTimestamp,
    updated_at: demoTimestamp,
  },
];

function normalizePlan(plan: Plan): Plan {
  return {
    ...plan,
    type: plan.type || "dental",
    tier: plan.tier || "standard",
    short_description: plan.short_description || "Essential coverage with trusted providers and clear pricing.",
    description: plan.description || plan.short_description || "Plan details are available in the quick view.",
    premium_individual: plan.premium_individual ?? 0,
    premium_family: plan.premium_family ?? plan.premium_individual ?? 0,
    coverage_network: plan.coverage_network || "National provider network",
    highlights: Array.isArray(plan.highlights) && plan.highlights.length > 0 ? plan.highlights : ["Trusted providers", "Member support", "Clear pricing"],
    waiting_period_days: plan.waiting_period_days ?? 0,
    network_size: plan.network_size ?? 0,
    deductible: plan.deductible ?? 0,
    out_of_pocket_max: plan.out_of_pocket_max ?? 0,
  };
}

function initials(name?: string | null, email?: string | null) {
  const source = (name || email || "BC").trim();
  const parts = source.split(/\s+/).filter(Boolean).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("") || "BC";
}

export default function PlansPage() {
  const router = useRouter();
  const { user, profile, isMember } = useUser();
  const { data, isLoading, error, refetch } = usePlans({ active: true });
  const { data: enrollmentsData, refetch: refetchEnrollments } = useEnrollments("active", Boolean(user && isMember));
  const { mutateAsync: createEnrollment, isPending: isEnrolling } = useCreateEnrollment();

  const plans = data?.data ?? [];
  const activeEnrollments = enrollmentsData?.data ?? [];

  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [coverageType, setCoverageType] = useState<CoverageType>("individual");

  const displayPlans = useMemo(() => {
    const source = plans.length > 0 ? plans : isLoading || error ? fallbackPlans : [];
    return source.map(normalizePlan);
  }, [error, isLoading, plans]);

  const filteredPlans = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return displayPlans;
    return displayPlans.filter((plan) => {
      const haystack = [plan.name, plan.slug, plan.description, plan.short_description, ...(plan.tags || []), ...(plan.highlights || [])]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [displayPlans, query]);

  const enrolledPlanIds = useMemo(() => new Set(activeEnrollments.map((item) => item.plan_id)), [activeEnrollments]);
  const selectedPlan = useMemo(() => filteredPlans.find((plan) => plan.id === selectedPlanId) ?? displayPlans.find((plan) => plan.id === selectedPlanId) ?? null, [displayPlans, filteredPlans, selectedPlanId]);
  const canEnrollSelectedPlan = Boolean(selectedPlan && uuidPattern.test(selectedPlan.id));
  const alreadyEnrolled = Boolean(selectedPlan && enrolledPlanIds.has(selectedPlan.id));

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  const handleEnroll = async () => {
    if (!selectedPlan) return;

    if (!user) {
      router.push("/login?redirect=/plans");
      return;
    }

    if (!isMember) {
      toast.error("Only member accounts can enroll in plans.");
      return;
    }

    if (!canEnrollSelectedPlan) {
      toast.error("This is a preview plan. Live enrollment requires a database-backed plan.");
      return;
    }

    try {
      await createEnrollment({ plan_id: selectedPlan.id, coverage_type: coverageType });
      toast.success(`Enrollment saved for ${selectedPlan.name}.`);
      await refetchEnrollments();
      setSelectedPlanId(null);
    } catch (enrollmentError) {
      const message = enrollmentError instanceof Error ? enrollmentError.message : "Unable to enroll right now.";
      toast.error(message);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-12 pt-4">
      <section className="overflow-hidden rounded-[32px] border border-slate-200 bg-[radial-gradient(circle_at_top_right,_rgba(14,165,233,0.16),_transparent_28%),linear-gradient(135deg,_#0f172a_0%,_#162033_55%,_#1e293b_100%)] px-6 py-8 text-white shadow-lg sm:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-300">Plan selection</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight">Choose coverage with live enrollment tracking</h1>
            <p className="mt-3 text-sm leading-7 text-slate-300 sm:text-base">
              Browse BeamCare plans, review monthly costs, and enroll directly into your account so each selection is stored against your member profile.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-sm">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-300">Plans shown</p>
              <p className="mt-2 text-2xl font-semibold text-white">{displayPlans.length}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-sm">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-300">Active plans</p>
              <p className="mt-2 text-2xl font-semibold text-white">{activeEnrollments.length}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-sm">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-300">Session</p>
              <p className="mt-2 text-sm font-semibold text-white">{user ? "Signed in" : "Guest browsing"}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-[320px_1fr] lg:items-start">
        <aside className="lg:sticky lg:top-24">
          {user ? (
            <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-base font-semibold text-white">
                  {initials(profile?.full_name, user.email)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-600">Profile</p>
                  <h2 className="mt-2 truncate text-xl font-semibold text-slate-900">{profile?.full_name || user.email}</h2>
                  <p className="mt-1 truncate text-sm text-slate-500">{profile?.email || user.email}</p>
                </div>
              </div>

              <div className="mt-5 grid gap-3">
                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Member ID</p>
                  <p className="mt-2 text-sm font-medium text-slate-900">{profile?.member_id || "Pending"}</p>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Role</p>
                  <p className="mt-2 text-sm font-medium capitalize text-slate-900">{profile?.role || "member"}</p>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Current enrollments</p>
                  <p className="mt-2 text-sm font-medium text-slate-900">{activeEnrollments.length} active plan{activeEnrollments.length === 1 ? "" : "s"}</p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <Link href="/profile" className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                  <UserCircle2 className="h-4 w-4" />
                  View profile
                </Link>
                <button onClick={handleLogout} className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800">
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-600">Sign in to enroll</p>
              <h2 className="mt-3 text-2xl font-semibold text-slate-900">Save plan selections to your account</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Log in or sign up to attach plan selections to your member record, view active plans, and manage benefits from your profile.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link href="/login?redirect=/plans" className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800">
                  <ShieldCheck className="h-4 w-4" />
                  Log in
                </Link>
                <Link href="/signup" className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                  Create account
                </Link>
              </div>
            </div>
          )}
        </aside>

        <section>
          <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-600">Live plans</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">Available coverage options</h2>
                <p className="mt-2 text-sm text-slate-600">Search plans and open any card to review benefits and enroll.</p>
              </div>
              <div className="relative w-full max-w-md">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search dental, vision, life, supplemental..."
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition focus:border-sky-300 focus:bg-white focus:ring-4 focus:ring-sky-100"
                />
              </div>
            </div>
          </div>

          {isLoading && plans.length === 0 && (
            <div className="mt-6 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-800">
              Loading live plans. Showing detailed preview cards meanwhile.
            </div>
          )}

          {error && (
            <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              Unable to load live plans. {plans.length === 0 ? "Showing preview plans for now." : ""} <button onClick={() => refetch()} className="underline">Retry</button>
            </div>
          )}

          <div className="mt-6">
            {filteredPlans.length === 0 ? (
              <div className="rounded-2xl border border-slate-100 bg-surface p-8 text-center">
                <p className="text-lg font-medium text-slate-900">No plans match your search</p>
                <p className="mt-2 text-sm text-slate-600">Try a different keyword or clear the search box.</p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {filteredPlans.map((plan) => (
                  <div key={plan.id} className="relative">
                    {enrolledPlanIds.has(plan.id) && (
                      <span className="absolute right-4 top-4 z-10 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 shadow-sm">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Enrolled
                      </span>
                    )}
                    <PlanCard plan={plan} onSelect={(selected) => setSelectedPlanId(selected.id)} ctaLabel="Quick view" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      <Modal open={!!selectedPlan} onClose={() => setSelectedPlanId(null)} title={selectedPlan?.name}>
        {!selectedPlan ? (
          <p className="text-sm text-slate-600">No plan selected.</p>
        ) : (
          <div className="space-y-5">
            <p className="text-sm text-slate-600">{selectedPlan.description || selectedPlan.short_description}</p>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-slate-500">Monthly (individual)</p>
                <p className="text-lg font-semibold text-slate-900">{formatCurrency(selectedPlan.premium_individual ?? 0)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Monthly (family)</p>
                <p className="text-lg font-semibold text-slate-900">{formatCurrency(selectedPlan.premium_family ?? 0)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Tier</p>
                <p className="text-lg font-semibold capitalize text-slate-900">{selectedPlan.tier}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Network</p>
                <p className="text-lg font-semibold text-slate-900">{selectedPlan.coverage_network}</p>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium text-slate-900">What&apos;s included</h4>
              <ul className="mt-2 list-disc pl-5 text-sm text-slate-600">
                {(selectedPlan.highlights || ["Preventive care", "In-network providers", "Telehealth support"]).map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            {user && isMember && canEnrollSelectedPlan ? (
              <div>
                <h4 className="text-sm font-medium text-slate-900">Coverage type</h4>
                <div className="mt-3 flex flex-wrap gap-2">
                  {COVERAGE_TYPE_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setCoverageType(option.value)}
                      className={`rounded-full border px-4 py-2 text-sm transition ${coverageType === option.value ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <Link href={`/plans/${selectedPlan.slug}`} className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                View full plan
              </Link>

              {alreadyEnrolled ? (
                <Link href="/my-plans" className="rounded-full bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700">
                  View my plans
                </Link>
              ) : user && isMember ? (
                <button
                  type="button"
                  onClick={handleEnroll}
                  disabled={isEnrolling || !canEnrollSelectedPlan}
                  className="rounded-full bg-sky-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isEnrolling ? "Saving..." : canEnrollSelectedPlan ? "Enroll now" : "Preview only"}
                </button>
              ) : (
                <Link href="/login?redirect=/plans" className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800">
                  Log in to enroll
                </Link>
              )}

              <button type="button" onClick={() => setSelectedPlanId(null)} className="rounded-full border border-slate-200 px-4 py-2 text-sm">
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
