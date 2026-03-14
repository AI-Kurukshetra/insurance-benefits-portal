"use client";

import type { DigitalIdCardProps } from "../../lib/types";
import QRCodeImage from "./QRCode";

export default function DigitalIDCard({ profile, enrollments }: DigitalIdCardProps) {
  const memberId = profile.member_id ?? profile.id.slice(0, 8).toUpperCase();
  const primaryPlan = enrollments[0]?.plan?.name ?? "BeamCare";
  const qrValue = JSON.stringify({ member_id: memberId, plan: primaryPlan, name: profile.full_name });

  return (
    <div className="card-3d-container h-56 w-full max-w-md">
      <div className="card-3d-inner h-56">
        <div className="card-face rounded-2xl border border-slate-200 bg-gradient-to-br from-sky-500 to-indigo-500 p-6 text-white">
          <p className="text-sm">BeamCare Member</p>
          <h2 className="mt-4 text-xl font-semibold">{profile.full_name}</h2>
          <p className="mt-2 text-xs">Member ID: {memberId}</p>
          <p className="mt-1 text-xs">Plan: {primaryPlan}</p>
        </div>
        <div className="card-face card-face-back rounded-2xl border border-slate-200 bg-white p-6">
          <p className="text-sm text-slate-600">Show this card at check-in.</p>
          <div className="mt-4">
            <QRCodeImage value={qrValue} />
          </div>
        </div>
      </div>
    </div>
  );
}
