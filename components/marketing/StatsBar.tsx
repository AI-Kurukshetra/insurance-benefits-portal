const stats = [
  { label: "Plans", value: "12" },
  { label: "Providers", value: "25+" },
  { label: "Avg Claim Time", value: "2 days" },
  { label: "Member NPS", value: "71" },
];

export default function StatsBar() {
  return (
    <section className="border-y border-slate-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 md:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="text-center">
            <p className="text-2xl font-semibold text-slate-900">{stat.value}</p>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
