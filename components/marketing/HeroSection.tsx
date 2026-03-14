export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-white via-sky-50 to-slate-100">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 lg:grid-cols-2 lg:items-center">
        <div className="space-y-6">
          <span className="inline-flex items-center rounded-full bg-sky-100 px-3 py-1 text-xs font-medium text-sky-700">
            BeamCare Employee Benefits
          </span>
          <h1 className="text-4xl font-semibold text-slate-900 md:text-5xl">
            Benefits simplified. Lives improved.
          </h1>
          <p className="text-lg text-slate-600">
            A digital-first platform for dental, vision, life, disability, and more. Enroll, manage claims, and track wellness in one place.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="/signup" className="rounded-full bg-sky-500 px-5 py-3 text-sm text-white hover:bg-sky-600">Get started</a>
            <a href="/plans" className="rounded-full border border-slate-200 px-5 py-3 text-sm text-slate-700 hover:border-slate-300">Browse plans</a>
          </div>
          <div className="flex items-center gap-6 text-xs text-slate-500">
            <span>Trusted by 300+ teams</span>
            <span>4.9/5 member satisfaction</span>
          </div>
        </div>
        <div className="relative">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg">
            <div className="grid gap-4">
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">Coverage Snapshot</p>
                <p className="mt-2 text-lg font-semibold text-slate-900">Dental Complete</p>
                <p className="text-sm text-slate-500">$29.99 / month</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">Claim status</p>
                <p className="mt-2 text-lg font-semibold text-emerald-600">Approved</p>
                <p className="text-sm text-slate-500">Payment on the way</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
