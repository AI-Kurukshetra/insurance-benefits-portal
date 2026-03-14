"use client";

import Link from "next/link";
import { useState } from "react";
import { signupAction } from "../../../actions/auth.actions";

export default function SignupPage() {
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="w-full">
      <div className="rounded-[30px] border border-white/80 bg-white/95 p-8 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-sky-600">Create account</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">Set up your BeamCare access</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">Your account uses Supabase when it is available and falls back to local session storage if user sync is unavailable. After signup, you will be sent to the login page.</p>
        </div>

        <form
          className="space-y-4"
          action={async (formData) => {
            setError(null);
            const result = await signupAction(formData);
            if (result?.error) setError(result.error);
          }}
        >
          <div>
            <label htmlFor="full_name" className="text-sm font-medium text-slate-700">
              Full name
            </label>
            <input
              id="full_name"
              name="full_name"
              required
              autoComplete="name"
              data-testid="input-fullname"
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-sky-300 focus:bg-white focus:ring-4 focus:ring-sky-100"
              placeholder="Enter your full name"
            />
          </div>

          <div>
            <label htmlFor="email" className="text-sm font-medium text-slate-700">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              data-testid="input-email"
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-sky-300 focus:bg-white focus:ring-4 focus:ring-sky-100"
              placeholder="name@company.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="text-sm font-medium text-slate-700">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="new-password"
              data-testid="input-password"
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-sky-300 focus:bg-white focus:ring-4 focus:ring-sky-100"
              placeholder="At least 8 characters"
            />
          </div>

          <label className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            <input type="checkbox" name="hipaa_consent" value="true" className="mt-1 h-4 w-4 rounded border-slate-300 text-sky-600" />
            <span>I agree to the HIPAA consent acknowledgement for handling protected health information.</span>
          </label>

          {error && <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

          <button
            type="submit"
            data-testid="btn-signup"
            className="inline-flex w-full items-center justify-center rounded-full bg-sky-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-sky-700 focus:outline-none focus:ring-4 focus:ring-sky-100"
          >
            Create account
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between gap-4 border-t border-slate-100 pt-5 text-sm text-slate-500">
          <span>Already have access?</span>
          <Link href="/login" className="font-medium text-sky-600 hover:text-sky-700">
            Log in
          </Link>
        </div>
      </div>
    </div>
  );
}
