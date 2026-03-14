"use client";

import Link from "next/link";
import { useState } from "react";
import { forgotPasswordAction } from "../../../actions/auth.actions";

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);

  return (
    <div className="w-full">
      <div className="rounded-[30px] border border-white/80 bg-white/95 p-8 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-sky-600">Password reset</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">Reset your password</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">We will send a reset link to the email attached to your BeamCare account.</p>
        </div>

        {sent ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            If your email exists, a reset link is on the way.
          </div>
        ) : (
          <form
            className="space-y-4"
            action={async (formData) => {
              await forgotPasswordAction(formData);
              setSent(true);
            }}
          >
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
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-sky-300 focus:bg-white focus:ring-4 focus:ring-sky-100"
                placeholder="name@company.com"
              />
            </div>
            <button className="inline-flex w-full items-center justify-center rounded-full bg-sky-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-sky-700 focus:outline-none focus:ring-4 focus:ring-sky-100">
              Send reset link
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-slate-100 pt-5 text-sm">
          <Link href="/login" className="font-medium text-sky-600 hover:text-sky-700">
            Back to login
          </Link>
        </div>
      </div>
    </div>
  );
}
