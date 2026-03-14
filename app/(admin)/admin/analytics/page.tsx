"use client";

import TrendChart from "@/components/admin/TrendChart";
import { useClaims } from "@/hooks/useClaims";

function buildTrend(dates: string[]) {
  const months = Array.from({ length: 6 }).map((_, idx) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - idx));
    return d.toLocaleString("en-US", { month: "short" });
  });
  const counts = months.reduce<Record<string, number>>((acc, month) => {
    acc[month] = 0;
    return acc;
  }, {});

  dates.forEach((date) => {
    const month = new Date(date).toLocaleString("en-US", { month: "short" });
    if (counts[month] !== undefined) counts[month] += 1;
  });

  return months.map((month) => ({ name: month, value: counts[month] ?? 0 }));
}

export default function AdminAnalyticsPage() {
  const { data } = useClaims();
  const claims = data?.data ?? [];
  const claimTrend = buildTrend(claims.map((claim) => claim.created_at));
  const approvalTrend = buildTrend(claims.filter((claim) => claim.status === "approved").map((claim) => claim.created_at));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Analytics</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <TrendChart title="Claims trend" data={claimTrend} />
        <TrendChart title="Approvals trend" data={approvalTrend} />
      </div>
    </div>
  );
}

