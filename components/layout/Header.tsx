"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState<{ email?: string; avatar_url?: string } | null>(null);

  useEffect(() => {
    let mounted = true;

    async function fetchProfile() {
      try {
        const res = await fetch("/api/profile");
        if (!res.ok) return;
        const json = await res.json();
        if (mounted && json?.data) {
          setProfile({ email: json.data.email, avatar_url: json.data.avatar_url });
        }
      } catch {
        // ignore
      }
    }

    fetchProfile();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <header className="w-full border-b border-slate-100 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <div className="flex items-center gap-3">
          {profile ? (
            <div className="mr-3 flex items-center gap-3">
              <img src={profile.avatar_url || "/brand/default-avatar.png"} alt="avatar" className="h-8 w-8 rounded-full object-cover" />
              <span className="text-sm text-slate-700">{profile.email}</span>
            </div>
          ) : null}

          <Link href="/" className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-md bg-gradient-to-br from-sky-500 to-indigo-500 shadow-lg" />
            <span className="text-lg font-semibold text-slate-900">BeamCare</span>
          </Link>
        </div>

        <nav className="hidden flex-1 items-center justify-end gap-4 text-sm md:flex">
          <Link href="/plans" className="text-slate-700 hover:text-slate-900">Plans</Link>
          <Link href="/plans/compare" className="text-slate-700 hover:text-slate-900">Compare</Link>
          <Link href="/providers" className="text-slate-700 hover:text-slate-900">Providers</Link>
          <Link href="/about" className="text-slate-700 hover:text-slate-900">About</Link>
          <Link href="/support" className="text-slate-700 hover:text-slate-900">Support</Link>

          {profile ? (
            <div className="ml-4 inline-flex items-center gap-2 rounded-md border border-slate-200 px-3 py-1 text-sm text-slate-700 hover:bg-slate-50">
              <Link href="/profile" className="inline-flex items-center gap-2">
                <img src={profile.avatar_url || "/brand/default-avatar.png"} alt="avatar" className="h-5 w-5 rounded-full object-cover" />
                <span>{profile.email}</span>
              </Link>
              <button
                onClick={async () => {
                  await fetch("/api/auth/logout", { method: "POST" });
                  window.location.href = "/";
                }}
                className="ml-2 text-xs text-slate-600 underline"
              >
                Sign out
              </button>
            </div>
          ) : (
            <>
              <Link href="/login" className="ml-4 rounded-md border border-slate-200 px-3 py-1 text-sm text-slate-700 hover:bg-slate-50">Log in</Link>
              <Link href="/signup" className="ml-2 rounded-md bg-sky-600 px-3 py-1 text-sm text-white hover:bg-sky-700">Sign up</Link>
            </>
          )}
        </nav>

        <div className="flex items-center md:hidden">
          <button aria-label="menu" onClick={() => setOpen((v) => !v)} className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200">
            <svg className="h-4 w-4 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" d={open ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-surface bg-white md:hidden">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-3">
            <Link href="/plans" className="py-2">Plans</Link>
            <Link href="/plans/compare" className="py-2">Compare</Link>
            <Link href="/providers" className="py-2">Providers</Link>
            <Link href="/about" className="py-2">About</Link>
            <Link href="/support" className="py-2">Support</Link>
            <div className="mt-2 flex gap-2 border-t border-surface pt-2">
              <Link href="/login" className="rounded-md border border-slate-200 px-3 py-1 text-sm">Log in</Link>
              <Link href="/signup" className="rounded-md bg-sky-600 px-3 py-1 text-sm text-white">Sign up</Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}