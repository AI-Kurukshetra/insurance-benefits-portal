import Link from "next/link";

const trustPoints = [
  "Real-time claims and enrollment access",
  "Role-based dashboards for members, employers, and admins",
  "Secure Supabase-backed authentication and profile data",
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(14,165,233,0.16),_transparent_30%),linear-gradient(180deg,_#f8fbff_0%,_#eef6ff_100%)]">
      <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative hidden overflow-hidden border-r border-sky-100 bg-slate-950 text-white lg:flex lg:flex-col lg:justify-between lg:px-12 lg:py-12">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(56,189,248,0.2),_transparent_35%),radial-gradient(circle_at_bottom_left,_rgba(14,165,233,0.18),_transparent_32%)]" />
          <div className="relative">
            <Link href="/" className="inline-flex items-center gap-3 text-white">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-sm font-semibold ring-1 ring-white/15">BC</span>
              <span className="text-xl font-semibold tracking-tight">BeamCare</span>
            </Link>
            <div className="mt-16 max-w-xl">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-300">Benefits portal</p>
              <h1 className="mt-4 text-5xl font-semibold leading-tight text-white">
                Login, enrollment, and profile access that stays tied to your live account data.
              </h1>
              <p className="mt-6 text-lg leading-8 text-slate-300">
                Keep the auth flow clean while preserving the dashboards, plan data, and member actions already working in the app.
              </p>
            </div>
          </div>

          <div className="relative grid gap-4">
            {trustPoints.map((item) => (
              <div key={item} className="rounded-3xl border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-sm">
                <p className="text-sm text-slate-200">{item}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="flex min-h-screen flex-col px-4 py-8 sm:px-6 lg:px-12">
          <div className="mx-auto flex w-full max-w-md items-center justify-between pb-8 lg:pb-10">
            <Link href="/" className="inline-flex items-center gap-3 text-slate-900">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-100 text-sm font-semibold text-sky-700">BC</span>
              <span className="text-lg font-semibold tracking-tight">BeamCare</span>
            </Link>
            <Link href="/plans" className="text-sm font-medium text-slate-600 hover:text-slate-900">
              Browse plans
            </Link>
          </div>

          <div className="mx-auto flex w-full max-w-md flex-1 items-center">
            {children}
          </div>
        </section>
      </div>
    </div>
  );
}
