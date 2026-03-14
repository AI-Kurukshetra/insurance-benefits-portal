"use client";

import { Building2, MapPin, SearchCheck } from "lucide-react";
import { useMemo, useState } from "react";
import EmptyState from "../../../components/shared/EmptyState";
import { ProviderCardSkeleton } from "../../../components/shared/Skeletons";
import ProviderFilters from "../../../components/providers/ProviderFilters";
import ProviderList from "../../../components/providers/ProviderList";
import { useProviders } from "../../../hooks/useProviders";
import { useDebounce } from "../../../hooks/useDebounce";

export default function ProvidersPage() {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [state, setState] = useState("");
  const [accepting, setAccepting] = useState(false);
  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading, error, refetch } = useProviders({
    search: debouncedSearch,
    type: type || undefined,
    state: state || undefined,
    accepting_new: accepting ? true : undefined,
  });

  const providers = data?.data ?? [];
  const total = data?.count ?? providers.length;
  const activeFilterCount = useMemo(
    () => [debouncedSearch, type, state, accepting ? "accepting" : ""].filter(Boolean).length,
    [accepting, debouncedSearch, state, type]
  );

  const handleReset = () => {
    setSearch("");
    setType("");
    setState("");
    setAccepting(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <section className="overflow-hidden rounded-[32px] border border-slate-200 bg-[radial-gradient(circle_at_top_right,_rgba(14,165,233,0.16),_transparent_28%),linear-gradient(135deg,_#0f172a_0%,_#162033_55%,_#1e293b_100%)] px-6 py-8 text-white shadow-lg sm:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-300">Provider search</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight">Find providers across the BeamCare network</h1>
            <p className="mt-3 text-sm leading-7 text-slate-300 sm:text-base">
              Search by specialty, state, and availability to find the provider that fits your care needs.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-sm">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-300">Results</p>
              <p className="mt-2 text-2xl font-semibold text-white">{total}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-sm">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-300">Active filters</p>
              <p className="mt-2 text-2xl font-semibold text-white">{activeFilterCount}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-sm">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-300">Network</p>
              <p className="mt-2 text-2xl font-semibold text-white">National</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-[320px_1fr] lg:items-start">
        <div className="lg:sticky lg:top-24">
          <ProviderFilters
            search={search}
            onSearchChange={setSearch}
            type={type}
            onTypeChange={setType}
            state={state}
            onStateChange={setState}
            accepting={accepting}
            onAcceptingChange={setAccepting}
            onReset={handleReset}
          />
        </div>

        <section>
          <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-600">Directory</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">Available providers</h2>
                <p className="mt-2 text-sm text-slate-600">Browse credentialed providers and narrow results with the filters on the left.</p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs font-medium text-slate-600">
                <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2">
                  <Building2 className="h-4 w-4 text-sky-600" />
                  BeamCare network
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2">
                  <MapPin className="h-4 w-4 text-sky-600" />
                  State-based search
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2">
                  <SearchCheck className="h-4 w-4 text-sky-600" />
                  Live filtering
                </span>
              </div>
            </div>
          </div>

          {isLoading && (
            <div className="mt-6 grid gap-5 xl:grid-cols-2">
              {Array.from({ length: 4 }).map((_, idx) => (
                <ProviderCardSkeleton key={idx} />
              ))}
            </div>
          )}

          {error && (
            <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              Unable to load providers. <button onClick={() => refetch()} className="underline">Retry</button>
            </div>
          )}

          {!isLoading && !error && providers.length === 0 && (
            <div className="mt-6">
              <EmptyState title="No providers found" description="Try a different search, provider type, or state filter." />
            </div>
          )}

          {!isLoading && !error && providers.length > 0 && <div className="mt-6"><ProviderList providers={providers} /></div>}
        </section>
      </div>
    </div>
  );
}
