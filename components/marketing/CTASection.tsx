export default function CTASection() {
  return (
    <section className="bg-slate-900 text-white">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="rounded-3xl bg-gradient-to-r from-sky-600 to-indigo-600 p-10">
          <h2 className="text-3xl font-semibold">Ready to transform benefits?</h2>
          <p className="mt-2 text-sm text-white/80">Launch BeamCare in days, not months.</p>
          <div className="mt-6 flex gap-3">
            <a href="/signup" className="rounded-full bg-white px-5 py-2 text-sm text-slate-900">Get started</a>
            <a href="/support" className="rounded-full border border-white/40 px-5 py-2 text-sm">Talk to sales</a>
          </div>
        </div>
      </div>
    </section>
  );
}
