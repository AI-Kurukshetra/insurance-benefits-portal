"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, ShieldCheck, UserCircle2 } from "lucide-react";
import { useUser } from "../shared/UserContext";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/my-plans", label: "My Plans" },
  { href: "/get-covered", label: "Get Covered" },
  { href: "/claims", label: "Claims" },
  { href: "/documents", label: "Documents" },
  { href: "/id-card", label: "ID Card" },
  { href: "/dependents", label: "Dependents" },
  { href: "/beneficiaries", label: "Beneficiaries" },
  { href: "/wellness", label: "Wellness" },
  { href: "/billing", label: "Billing" },
  { href: "/notifications", label: "Notifications" },
  { href: "/profile", label: "Profile" },
];

function initials(name?: string | null, email?: string | null) {
  const source = (name || email || "BC").trim();
  const parts = source.split(/\s+/).filter(Boolean).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("") || "BC";
}

export default function MemberSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, user, isLoading } = useUser();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  return (
    <aside className="hidden border-r border-slate-200 bg-white lg:flex lg:w-72 lg:flex-col">
      <div className="border-b border-slate-100 p-6">
        <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Member</p>
        <h2 className="mt-2 text-lg font-semibold text-slate-900">BeamCare</h2>
      </div>

      <div className="p-4">
        <div className="rounded-[28px] border border-slate-200 bg-[radial-gradient(circle_at_top,_rgba(14,165,233,0.14),_transparent_45%),linear-gradient(180deg,_#ffffff_0%,_#f8fafc_100%)] p-4 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-sm font-semibold text-white">
              {initials(profile?.full_name, user?.email)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900">{isLoading ? "Loading profile" : profile?.full_name || user?.email || "Member"}</p>
              <p className="mt-1 truncate text-xs text-slate-500">{profile?.email || user?.email || "No email available"}</p>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-slate-100 bg-white px-3 py-3">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-sky-600">
              <ShieldCheck className="h-3.5 w-3.5" />
              Profile
            </p>
            <p className="mt-2 text-sm text-slate-700">Role: {profile?.role || "member"}</p>
            <p className="mt-1 text-sm text-slate-700">Member ID: {profile?.member_id || "Pending"}</p>
            {profile?.department ? <p className="mt-1 text-sm text-slate-700">Department: {profile.department}</p> : null}
          </div>

          <div className="mt-4 flex gap-2">
            <Link href="/profile" className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
              <UserCircle2 className="h-4 w-4" />
              View profile
            </Link>
            <button onClick={handleLogout} className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800">
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-4 pb-6">
        <div className="flex flex-col gap-2">
          {links.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-xl px-3 py-2.5 text-sm transition ${active ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </aside>
  );
}
