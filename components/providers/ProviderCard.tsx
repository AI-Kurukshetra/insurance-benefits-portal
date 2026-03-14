import { Globe, MapPin, Phone, ShieldCheck, Star, Users } from "lucide-react";
import type { ProviderCardProps } from "../../lib/types";

function formatTypeLabel(type: string) {
  return type.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function ProviderCard({ provider, onSelect }: ProviderCardProps) {
  const location = [provider.city, provider.state].filter(Boolean).join(", ") || "Location available on request";
  const languages = provider.languages?.length ? provider.languages.slice(0, 3).join(", ") : "English";

  return (
    <article
      className="group rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
      data-testid={`provider-${provider.id}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-slate-900 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-white">
              {formatTypeLabel(provider.type)}
            </span>
            {provider.accepting_new && (
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700">
                Accepting new patients
              </span>
            )}
          </div>
          <h3 className="mt-4 text-xl font-semibold tracking-tight text-slate-900">{provider.name}</h3>
          <p className="mt-2 text-sm text-slate-600">{provider.specialty || "Network provider"}</p>
        </div>
        <div className="rounded-2xl border border-slate-100 bg-slate-50 px-3 py-2 text-right">
          <div className="inline-flex items-center gap-1 text-amber-500">
            <Star className="h-4 w-4 fill-current" />
            <span className="text-sm font-semibold text-slate-900">{provider.rating.toFixed(1)}</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">{provider.review_count} reviews</p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            <MapPin className="h-3.5 w-3.5 text-sky-600" />
            Location
          </p>
          <p className="mt-2 text-sm font-medium text-slate-900">{location}</p>
          <p className="mt-1 text-xs text-slate-500">{provider.address || "Address available after selection"}</p>
        </div>
        <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            <Users className="h-3.5 w-3.5 text-sky-600" />
            Languages
          </p>
          <p className="mt-2 text-sm font-medium text-slate-900">{languages}</p>
          <p className="mt-1 text-xs text-slate-500">{provider.is_credentialed ? "Credentialed in the BeamCare network" : "Credentialing in progress"}</p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-slate-600">
        <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1.5">
          <Phone className="h-4 w-4 text-slate-400" />
          {provider.phone || "Phone available on request"}
        </span>
        <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1.5">
          <ShieldCheck className="h-4 w-4 text-slate-400" />
          {provider.insurances?.[0] || "BeamCare network"}
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        {provider.website ? (
          <a
            href={provider.website}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
          >
            <Globe className="h-4 w-4" />
            Visit website
          </a>
        ) : null}
        {onSelect ? (
          <button
            onClick={() => onSelect(provider)}
            className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            Select provider
          </button>
        ) : null}
      </div>
    </article>
  );
}
