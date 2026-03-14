import Link from "next/link";

export default function MarketingFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-lg font-semibold text-slate-900">BeamCare</p>
          <p className="text-sm text-slate-500">Benefits simplified. Lives improved.</p>
        </div>
        <div className="flex flex-wrap gap-4 text-sm text-slate-600">
          <Link href="/about">About</Link>
          <Link href="/support">Support</Link>
          <Link href="/plans">Plans</Link>
          <Link href="/providers">Providers</Link>
        </div>
      </div>
    </footer>
  );
}
