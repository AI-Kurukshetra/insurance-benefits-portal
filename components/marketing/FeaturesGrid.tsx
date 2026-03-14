const features = [
  { title: "Enrollment wizard", body: "Guide employees through plan selection in four clear steps." },
  { title: "Instant claims", body: "Upload receipts and get real-time status updates." },
  { title: "Digital ID cards", body: "Access coverage details and QR code anytime." },
  { title: "Wellness rewards", body: "Track points and redeem perks in-app." },
];

export default function FeaturesGrid() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="mb-10 max-w-2xl">
          <h2 className="text-3xl font-semibold text-slate-900">Everything employees need in one place</h2>
          <p className="mt-2 text-slate-600">Built to reduce HR overhead and keep members informed.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {features.map((feature) => (
            <div key={feature.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <h3 className="text-lg font-semibold text-slate-900">{feature.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{feature.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
