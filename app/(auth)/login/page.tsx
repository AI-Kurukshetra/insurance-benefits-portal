"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { loginAction } from "../../../actions/auth.actions";

export default function LoginPage() {
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  const redirect = searchParams.get("redirect") ?? "";
  const showResetSuccess = searchParams.get("reset") === "success";
  const showSignupNotice = searchParams.get("signup") === "check-email";

  return (
    <div className="w-full">
      <div className="rounded-[30px] border border-white/80 bg-white/95 p-8 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-sky-600">Account access</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">Welcome back</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">Sign in to access your live benefits data, claims, and plan details.</p>
        </div>

        {showResetSuccess && (
          <div className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            Password updated. You can log in with your new password now.
          </div>
        )}

        {showSignupNotice && (
          <div className="mb-4 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-700">
            Account created successfully. Log in with your new email and password.
          </div>
        )}

        <form
          className="space-y-4"
          action={async (formData) => {
            setError(null);
            const result = await loginAction(formData);
            if (result?.error) setError(result.error);
          }}
        >
          <input type="hidden" name="redirect" value={redirect} />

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
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="password" className="text-sm font-medium text-slate-700">
                Password
              </label>
              <Link href="/forgot-password" className="text-sm font-medium text-sky-600 hover:text-sky-700">
                Forgot password?
              </Link>
            </div>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              data-testid="input-password"
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-sky-300 focus:bg-white focus:ring-4 focus:ring-sky-100"
              placeholder="Enter your password"
            />
          </div>

          {error && <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

          <button
            type="submit"
            data-testid="btn-login"
            className="inline-flex w-full items-center justify-center rounded-full bg-slate-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-200"
          >
            Log in
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between gap-4 border-t border-slate-100 pt-5 text-sm text-slate-500">
          <span>Need an account?</span>
          <Link href="/signup" className="font-medium text-sky-600 hover:text-sky-700">
            Create account
          </Link>
        </div>
      </div>
    </div>
  );
}
