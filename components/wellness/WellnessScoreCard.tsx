"use client";

import { TrendingUp, TrendingDown } from "lucide-react";

interface WellnessScoreCardProps {
  score: number;
  trend: string;
  lastUpdated: string;
}

export default function WellnessScoreCard({ score, trend, lastUpdated }: WellnessScoreCardProps) {
  const isUp = trend === "up";
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      <p className="text-xs uppercase text-slate-400">Wellness score</p>
      <div className="mt-2 flex items-center gap-3">
        <p className="text-3xl font-semibold text-slate-900">{score}</p>
        <span className={`inline-flex items-center gap-1 text-xs ${isUp ? "text-emerald-600" : "text-rose-600"}`}>
          {isUp ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
          {isUp ? "Trending up" : "Trending down"}
        </span>
      </div>
      <p className="mt-2 text-xs text-slate-400">Updated {new Date(lastUpdated).toLocaleDateString()}</p>
    </div>
  );
}
