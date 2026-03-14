import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-slate-50 to-sky-50">
      <div className="text-center">
        <p className="text-sm uppercase tracking-[0.2em] text-slate-400">404</p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-900">We could not find that page</h1>
        <p className="mt-3 text-slate-600">Try heading back to the dashboard or explore plans.</p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link className="rounded-full bg-sky-500 px-5 py-2 text-white hover:bg-sky-600" href="/">
            Go home
          </Link>
          <Link className="rounded-full border border-slate-200 px-5 py-2 text-slate-700 hover:border-slate-300" href="/plans">
            Browse plans
          </Link>
        </div>
      </div>
    </div>
  );
}
