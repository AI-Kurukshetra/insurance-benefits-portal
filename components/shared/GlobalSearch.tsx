"use client";

import { useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "../../lib/supabase/client";
import type { Claim, Plan, Provider } from "../../lib/types";

interface SearchResult {
  type: "plan" | "claim" | "provider";
  label: string;
  href: string;
}

export default function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    const fetchResults = async () => {
      if (!query.trim()) {
        setResults([]);
        return;
      }
      const supabase = createSupabaseBrowserClient();
      const [plans, claims, providers] = await Promise.all([
        supabase.from("plans").select("id,name,slug").ilike("name", `%${query}%`).limit(5),
        supabase.from("claims").select("id,claim_number").ilike("claim_number", `%${query}%`).limit(5),
        supabase.from("providers_directory").select("id,name").ilike("name", `%${query}%`).limit(5),
      ]);

      const entries: SearchResult[] = [];
      (plans.data as Plan[] | null)?.forEach((plan) => entries.push({ type: "plan", label: plan.name, href: `/plans/${plan.slug}` }));
      (claims.data as Claim[] | null)?.forEach((claim) => entries.push({ type: "claim", label: claim.claim_number, href: `/claims/${claim.id}` }));
      (providers.data as Provider[] | null)?.forEach((provider) => entries.push({ type: "provider", label: provider.name, href: `/providers` }));

      setResults(entries);
    };

    const timeout = setTimeout(fetchResults, 250);
    return () => clearTimeout(timeout);
  }, [query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 pt-24">
      <div className="w-full max-w-lg rounded-2xl bg-white p-4 shadow-lg">
        <div className="flex items-center gap-2">
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search plans, claims, providers..."
            className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
          <button className="text-sm text-slate-500" onClick={() => setOpen(false)}>
            Close
          </button>
        </div>
        <div className="mt-3 space-y-2">
          {results.length === 0 ? (
            <p className="text-sm text-slate-500">Start typing to search.</p>
          ) : (
            results.map((result) => (
              <a key={result.href + result.label} href={result.href} className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-50">
                <span className="text-xs uppercase text-slate-400">{result.type}</span>
                <div className="text-slate-700">{result.label}</div>
              </a>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
