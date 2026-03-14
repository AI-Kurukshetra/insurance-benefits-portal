"use client";

import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  Briefcase,
  Building2,
  CalendarDays,
  IdCard,
  Mail,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { useUser } from "../../../components/shared/UserContext";
import { ProfileSkeleton } from "../../../components/shared/Skeletons";
import { useEnrollments } from "../../../hooks/useEnrollments";

function formatDate(value?: string | null) {
  if (!value) return "Not available";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function initials(name?: string | null, email?: string | null) {
  const source = (name || email || "BC").trim();
  const parts = source.split(/\s+/).filter(Boolean).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("") || "BC";
}

function DetailCard({
  icon,
  label,
  value,
  helper,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  helper?: string;
}) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">{icon}</div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{label}</p>
          <p className="mt-2 text-base font-semibold text-slate-900">{value}</p>
          {helper ? <p className="mt-1 text-sm text-slate-500">{helper}</p> : null}
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { profile, isLoading } = useUser();
  const { data: enrollmentsData, isLoading: enrollmentsLoading } = useEnrollments("active", Boolean(profile));

  if (isLoading || !profile) {
    return <ProfileSkeleton />;
  }

  const enrollments = enrollmentsData?.data ?? [];
  const activePlanNames = enrollments.map((enrollment) => enrollment.plan?.name).filter(Boolean);
  const notificationStatus = profile.notification_prefs?.email_enrollment ? "Email updates enabled" : "Email updates paused";
  const location = [profile.city, profile.state, profile.zip].filter(Boolean).join(", ") || "Address not added";

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[32px] border border-slate-200 bg-[radial-gradient(circle_at_top_right,_rgba(56,189,248,0.18),_transparent_28%),linear-gradient(135deg,_#0f172a_0%,_#162033_58%,_#1e293b_100%)] p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-white/12 text-xl font-semibold text-white ring-1 ring-white/20">
              {initials(profile.full_name, profile.email)}
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-sky-300">Member profile</p>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{profile.full_name}</h1>
              <p className="mt-2 text-sm text-slate-300">{profile.email}</p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-200">
                <span className="rounded-full bg-white/10 px-3 py-1">Role: {profile.role}</span>
                <span className="rounded-full bg-white/10 px-3 py-1">Member ID: {profile.member_id ?? "Pending"}</span>
                <span className="rounded-full bg-white/10 px-3 py-1">Joined {formatDate(profile.created_at)}</span>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-sm">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-300">Active plans</p>
              <p className="mt-2 text-2xl font-semibold text-white">{enrollmentsLoading ? "..." : enrollments.length}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-sm">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-300">HIPAA</p>
              <p className="mt-2 text-sm font-semibold text-white">{profile.hipaa_consent ? "Consented" : "Pending"}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-sm">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-300">Status</p>
              <p className="mt-2 text-sm font-semibold text-white">{profile.onboarding_complete ? "Ready" : "Setup needed"}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <DetailCard icon={<Mail className="h-5 w-5" />} label="Email" value={profile.email} helper="Primary account contact" />
        <DetailCard icon={<IdCard className="h-5 w-5" />} label="Member ID" value={profile.member_id ?? "Pending assignment"} helper="Shown on your plan records" />
        <DetailCard icon={<ShieldCheck className="h-5 w-5" />} label="Privacy" value={profile.hipaa_consent ? "HIPAA consent complete" : "HIPAA consent missing"} helper={profile.hipaa_consented_at ? `Updated ${formatDate(profile.hipaa_consented_at)}` : "Consent date not available"} />
        <DetailCard icon={<BellRing className="h-5 w-5" />} label="Notifications" value={notificationStatus} helper="Enrollment and claims alerts" />
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-600">Account details</p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-900">Member information</h2>
            </div>
            <Link href="/plans" className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
              Explore plans
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Department</p>
              <div className="mt-3 flex items-center gap-2 text-sm font-medium text-slate-900">
                <Building2 className="h-4 w-4 text-slate-400" />
                <span>{profile.department ?? "Not added yet"}</span>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Job title</p>
              <div className="mt-3 flex items-center gap-2 text-sm font-medium text-slate-900">
                <Briefcase className="h-4 w-4 text-slate-400" />
                <span>{profile.job_title ?? "Not added yet"}</span>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Birth date</p>
              <div className="mt-3 flex items-center gap-2 text-sm font-medium text-slate-900">
                <CalendarDays className="h-4 w-4 text-slate-400" />
                <span>{formatDate(profile.date_of_birth)}</span>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Location</p>
              <div className="mt-3 flex items-center gap-2 text-sm font-medium text-slate-900">
                <MapPin className="h-4 w-4 text-slate-400" />
                <span>{location}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Street address</p>
            <p className="mt-3 text-sm font-medium text-slate-900">{profile.address ?? "No mailing address on file yet."}</p>
          </div>
        </section>

        <section className="space-y-6">
          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-600">Coverage snapshot</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900">Current plans</h2>
            {enrollmentsLoading ? (
              <p className="mt-4 text-sm text-slate-500">Loading your active plans...</p>
            ) : activePlanNames.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                No active plan yet. Choose a plan to see it reflected here.
              </div>
            ) : (
              <div className="mt-4 flex flex-wrap gap-2">
                {activePlanNames.map((name) => (
                  <span key={name} className="rounded-full bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
                    {name}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-5 flex flex-wrap gap-2">
              <Link href="/my-plans" className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800">
                View my plans
              </Link>
              <Link href="/plans" className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                Add another plan
              </Link>
            </div>
          </div>

          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-600">Account health</p>
            <div className="mt-4 space-y-3">
              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-700">
                Profile completion is <span className="font-semibold text-slate-900">{profile.onboarding_complete ? "on track" : "still pending"}</span>.
              </div>
              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-700">
                Enrollment emails are <span className="font-semibold text-slate-900">{profile.notification_prefs?.email_enrollment ? "enabled" : "disabled"}</span>.
              </div>
              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-700">
                Claims and benefits stay linked to member ID <span className="font-semibold text-slate-900">{profile.member_id ?? "pending"}</span>.
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}