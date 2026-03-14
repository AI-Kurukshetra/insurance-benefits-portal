"use client";

import Link from "next/link";
import { useState } from "react";
import { resetPasswordAction } from "../../../actions/auth.actions";

export default function ResetPasswordPage() {
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="w-full">
      <div className="rounded-[30px] border border-white/80 bg-white/95 p-8 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-sky-600">Set new password</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">Choose a new password</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">Use a strong password so your account and benefits data stay protected.</p>
        </div>

        <form
          className="space-y-4"
          action={async (formData) => {
            setError(null);
            const result = await resetPasswordAction(formData);
            if (result?.error) setError(result.error);
          }}
        >
          <div>
            <label htmlFor="password" className="text-sm font-medium text-slate-700">
              New password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="new-password"
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-sky-300 focus:bg-white focus:ring-4 focus:ring-sky-100"
            />
          </div>
          <div>
            <label htmlFor="confirm_password" className="text-sm font-medium text-slate-700">
              Confirm password
            </label>
            <input
              id="confirm_password"
              name="confirm_password"
              type="password"
              required
              autoComplete="new-password"
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-sky-300 focus:bg-white focus:ring-4 focus:ring-sky-100"
            />
          </div>

          {error && <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

          <button className="inline-flex w-full items-center justify-center rounded-full bg-slate-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-200">
            Update password
          </button>
        </form>

        <div className="mt-6 border-t border-slate-100 pt-5 text-sm">
          <Link href="/login" className="font-medium text-sky-600 hover:text-sky-700">
            Back to login
          </Link>
        </div>
      </div>
    </div>
  );
}
