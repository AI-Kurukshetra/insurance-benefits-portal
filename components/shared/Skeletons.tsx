export function PlanCardSkeleton() {
  return <div className="h-48 rounded-2xl border border-slate-200 shimmer-bg" />;
}

export function PlanGridSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, idx) => (
        <PlanCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function ClaimCardSkeleton() {
  return <div className="h-28 rounded-2xl border border-slate-200 shimmer-bg" />;
}

export function ClaimsListSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 4 }).map((_, idx) => (
        <ClaimCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function StatsCardSkeleton() {
  return <div className="h-24 rounded-2xl border border-slate-200 shimmer-bg" />;
}

export function StatsRowSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, idx) => (
        <StatsCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function IDCardSkeleton() {
  return <div className="h-56 rounded-2xl border border-slate-200 shimmer-bg" />;
}

export function ProviderCardSkeleton() {
  return <div className="h-40 rounded-2xl border border-slate-200 shimmer-bg" />;
}

export function TableRowSkeleton() {
  return <div className="h-10 rounded-xl border border-slate-200 shimmer-bg" />;
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, idx) => (
        <TableRowSkeleton key={idx} />
      ))}
    </div>
  );
}

export function ProfileSkeleton() {
  return <div className="h-64 rounded-2xl border border-slate-200 shimmer-bg" />;
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <StatsRowSkeleton />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ClaimsListSkeleton />
        </div>
        <div className="space-y-3">
          <ProviderCardSkeleton />
          <ProviderCardSkeleton />
        </div>
      </div>
    </div>
  );
}
