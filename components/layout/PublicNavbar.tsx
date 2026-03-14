"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { LogOut, UserCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useUser } from "../shared/UserContext";
import { roleHome } from "../../lib/auth";

const navLinks = [
  { label: "Plans", href: "/plans" },
  { label: "Compare", href: "/plans/compare" },
  { label: "Providers", href: "/providers" },
  { label: "Support", href: "/support" },
];

function initials(name?: string | null, email?: string | null) {
  const source = (name || email || "BC").trim();
  const parts = source.split(/\s+/).filter(Boolean).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("") || "BC";
}

export default function PublicNavbar() {
  const router = useRouter();
  const { user, profile, isLoading } = useUser();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const profileHref = useMemo(() => {
    if (!profile?.role) return "/profile";
    return profile.role === "member" ? "/profile" : roleHome(profile.role);
  }, [profile?.role]);

  const displayName = profile?.full_name || user?.email || "Member";
  const displayEmail = profile?.email || user?.email || "";

  const handleSignOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setOpen(false);
    router.push("/");
    router.refresh();
  };

  return (
    <header className={`fixed inset-x-0 top-0 z-40 transition ${scrolled ? "border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur" : "bg-transparent"}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/" className="flex items-center gap-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-sm font-semibold text-sky-600">BC</span>
            <span className="text-lg font-semibold text-slate-900">BeamCare</span>
          </Link>

          {user && !isLoading ? (
            <div className="hidden min-w-0 items-center gap-3 rounded-2xl border border-slate-200 bg-white/90 px-3 py-2 shadow-sm lg:flex">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-900 text-xs font-semibold text-white">
                {initials(profile?.full_name, user.email)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">{displayName}</p>
                <p className="truncate text-xs text-slate-500">{displayEmail}</p>
              </div>
              <Link href={profileHref} className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50">
                View profile
              </Link>
            </div>
          ) : null}
        </div>

        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className="text-sm text-slate-600 transition hover:text-slate-900">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          ) : (
            <>
              <Link href="/login" className="text-sm text-slate-600 hover:text-slate-900">Log in</Link>
              <Link href="/signup" className="rounded-full bg-sky-500 px-4 py-2 text-sm text-white hover:bg-sky-600">Get started</Link>
            </>
          )}
        </div>

        <button
          className="md:hidden rounded-lg border border-slate-200 bg-white/90 px-3 py-2 text-sm shadow-sm"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          Menu
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4">
            {user ? (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center gap-3">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-900 text-xs font-semibold text-white">
                    {initials(profile?.full_name, user.email)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{displayName}</p>
                    <p className="truncate text-xs text-slate-500">{displayEmail}</p>
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  <Link href={profileHref} className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700" onClick={() => setOpen(false)}>
                    <span className="inline-flex items-center gap-1.5"><UserCircle2 className="h-3.5 w-3.5" /> Profile</span>
                  </Link>
                  <button type="button" onClick={handleSignOut} className="rounded-full bg-slate-900 px-3 py-1.5 text-xs font-medium text-white">
                    Sign out
                  </button>
                </div>
              </div>
            ) : null}

            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} className="text-sm text-slate-700" onClick={() => setOpen(false)}>
                {link.label}
              </Link>
            ))}

            {!user ? (
              <div className="flex gap-3 pt-2">
                <Link href="/login" className="text-sm text-slate-600" onClick={() => setOpen(false)}>Log in</Link>
                <Link href="/signup" className="rounded-full bg-sky-500 px-4 py-2 text-sm text-white" onClick={() => setOpen(false)}>Get started</Link>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </header>
  );
}
