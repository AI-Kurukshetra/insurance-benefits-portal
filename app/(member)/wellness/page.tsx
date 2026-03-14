"use client";

import EmptyState from "../../../components/shared/EmptyState";
import { TableSkeleton } from "../../../components/shared/Skeletons";
import WellnessPerkCard from "../../../components/wellness/WellnessPerkCard";
import WellnessPointsChart from "../../../components/wellness/WellnessPointsChart";
import WellnessScoreCard from "../../../components/wellness/WellnessScoreCard";
import { useClaimWellnessPerk, useWellnessPerks, useWellnessScore } from "../../../hooks/useWellness";

export default function WellnessPage() {
  const { data: scoreData, isLoading: scoreLoading } = useWellnessScore();
  const { data: perksData, isLoading: perksLoading, error, refetch } = useWellnessPerks();
  const { mutateAsync: claimPerk } = useClaimWellnessPerk();

  const score = scoreData?.data.score ?? 0;
  const perks = perksData?.data ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Wellness</h1>

      {scoreLoading ? (
        <TableSkeleton rows={2} />
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          <WellnessScoreCard
            score={score}
            trend={scoreData?.data.trend ?? "up"}
            lastUpdated={scoreData?.data.last_updated ?? new Date().toISOString()}
          />
          <WellnessPointsChart score={score} />
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="text-sm font-semibold text-slate-900">Next perk</h3>
            <p className="mt-2 text-sm text-slate-600">Keep earning points to unlock rewards.</p>
          </div>
        </div>
      )}

      {perksLoading && <TableSkeleton rows={3} />}

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          Unable to load wellness perks. <button onClick={() => refetch()} className="underline">Retry</button>
        </div>
      )}

      {!perksLoading && !error && perks.length === 0 && (
        <EmptyState title="No perks yet" description="Complete activities to unlock perks." />
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {perks.map((perk) => (
          <WellnessPerkCard key={perk.id} perk={perk} onClaim={() => claimPerk(perk.perk_type)} />
        ))}
      </div>
    </div>
  );
}
