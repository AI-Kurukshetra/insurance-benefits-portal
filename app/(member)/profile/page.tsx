"use client";

import { useUser } from "../../../components/shared/UserContext";
import { ProfileSkeleton } from "../../../components/shared/Skeletons";

export default function ProfilePage() {
  const { profile, isLoading } = useUser();

  if (isLoading || !profile) {
    return <ProfileSkeleton />;
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-slate-900">Profile</h1>
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="text-xs text-slate-400">Full name</p>
            <p className="text-sm text-slate-700">{profile.full_name}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Email</p>
            <p className="text-sm text-slate-700">{profile.email}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Department</p>
            <p className="text-sm text-slate-700">{profile.department ?? "Not set"}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Job title</p>
            <p className="text-sm text-slate-700">{profile.job_title ?? "Not set"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
