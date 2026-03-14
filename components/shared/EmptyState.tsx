import Link from "next/link";
import type { EmptyStateProps } from "../../lib/types";

const variants = {
  plans: { title: "Explore plans", description: "Browse coverage options tailored to you.", color: "bg-sky-100 text-sky-700" },
  claims: { title: "No claims yet", description: "Submit a claim in a few quick steps.", color: "bg-emerald-100 text-emerald-700" },
  providers: { title: "Find a provider", description: "Search the network to get care fast.", color: "bg-indigo-100 text-indigo-700" },
  notifications: { title: "All caught up", description: "You have no new notifications.", color: "bg-amber-100 text-amber-700" },
  documents: { title: "No documents", description: "Upload or view your plan documents here.", color: "bg-slate-100 text-slate-700" },
  dependents: { title: "Add dependents", description: "Keep your family covered under one plan.", color: "bg-rose-100 text-rose-700" },
  general: { title: "Nothing here yet", description: "Check back soon for updates.", color: "bg-slate-100 text-slate-700" },
} as const;

type VariantKey = keyof typeof variants;

export default function EmptyState(props: EmptyStateProps & { variant?: VariantKey }) {
  const key: VariantKey = props.variant ?? "general";
  const variant = variants[key];
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
      <div className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${variant.color}`}>i</div>
      <h3 className="mt-4 text-lg font-semibold text-slate-900">{props.title || variant.title}</h3>
      <p className="mt-2 text-sm text-slate-600">{props.description || variant.description}</p>
      {props.actionHref ? (
        <Link
          href={props.actionHref}
          className="mt-4 inline-flex items-center rounded-full bg-sky-500 px-4 py-2 text-sm text-white hover:bg-sky-600"
        >
          {props.actionLabel ?? "Get started"}
        </Link>
      ) : null}
    </div>
  );
}
