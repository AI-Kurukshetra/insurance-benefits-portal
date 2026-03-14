"use client";

import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

interface WellnessPointsChartProps {
  score: number;
}

export default function WellnessPointsChart({ score }: WellnessPointsChartProps) {
  const data = Array.from({ length: 6 }).map((_, idx) => ({
    month: new Date(new Date().getFullYear(), new Date().getMonth() - (5 - idx), 1).toLocaleString("en-US", { month: "short" }),
    points: Math.max(100, score - (5 - idx) * 45),
  }));

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      <h3 className="text-sm font-semibold text-slate-900">Points trend</h3>
      <div className="mt-4 h-40">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <XAxis dataKey="month" tickLine={false} axisLine={false} />
            <YAxis hide />
            <Tooltip />
            <Line type="monotone" dataKey="points" stroke="#0ea5e9" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
