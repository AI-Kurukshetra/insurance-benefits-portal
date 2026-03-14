"use client";

import DigitalIDCard from "../../../components/id-card/DigitalIDCard";
import { IDCardSkeleton } from "../../../components/shared/Skeletons";
import { useEnrollments } from "../../../hooks/useEnrollments";
import { useUser } from "../../../components/shared/UserContext";

export default function IDCardPage() {
  const { profile, isLoading } = useUser();
  const { data, isLoading: enrollmentsLoading } = useEnrollments("active");
  const enrollments = data?.data ?? [];

  if (isLoading || enrollmentsLoading || !profile) {
    return <IDCardSkeleton />;
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-slate-900">Digital ID Card</h1>
      <DigitalIDCard profile={profile} enrollments={enrollments} />
    </div>
  );
}
