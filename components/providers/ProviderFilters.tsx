"use client";

import { MapPin, RotateCcw, Search, SlidersHorizontal } from "lucide-react";

interface ProviderFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  type: string;
  onTypeChange: (value: string) => void;
  state: string;
  onStateChange: (value: string) => void;
  accepting: boolean;
  onAcceptingChange: (value: boolean) => void;
  onReset: () => void;
}

export default function ProviderFilters({
  search,
  onSearchChange,
  type,
  onTypeChange,
  state,
  onStateChange,
  accepting,
  onAcceptingChange,
  onReset,
}: ProviderFiltersProps) {
  return (
    <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-600">Filters</p>
          <h2 className="mt-2 text-xl font-semibold text-slate-900">Find the right provider</h2>
        </div>
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
          <SlidersHorizontal className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Search by name</span>
          <div className="relative mt-2">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition focus:border-sky-300 focus:bg-white focus:ring-4 focus:ring-sky-100"
              placeholder="Search provider name"
            />
          </div>
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">Provider type</span>
          <select
            value={type}
            onChange={(event) => onTypeChange(event.target.value)}
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-300 focus:bg-white focus:ring-4 focus:ring-sky-100"
          >
            <option value="">All types</option>
            <option value="dental">Dental</option>
            <option value="vision">Vision</option>
            <option value="medical">Medical</option>
            <option value="hospital">Hospital</option>
          </select>
        </label>

        <label className="block">
          <span className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <MapPin className="h-4 w-4 text-slate-400" />
            State
          </span>
          <input
            value={state}
            onChange={(event) => onStateChange(event.target.value.toUpperCase().slice(0, 2))}
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm uppercase text-slate-900 outline-none transition focus:border-sky-300 focus:bg-white focus:ring-4 focus:ring-sky-100"
            placeholder="CA"
            maxLength={2}
          />
        </label>

        <label className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
          <div>
            <p className="text-sm font-medium text-slate-900">Accepting new patients</p>
            <p className="mt-1 text-xs text-slate-500">Show providers available for new appointments.</p>
          </div>
          <input
            type="checkbox"
            checked={accepting}
            onChange={(event) => onAcceptingChange(event.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-sky-600"
          />
        </label>
      </div>

      <button
        type="button"
        onClick={onReset}
        className="mt-5 inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
      >
        <RotateCcw className="h-4 w-4" />
        Reset filters
      </button>
    </div>
  );
}
