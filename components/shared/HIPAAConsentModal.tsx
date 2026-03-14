"use client";

import { useEffect, useState } from "react";

export default function HIPAAConsentModal({ onAccept }: { onAccept: () => void }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(true);
  }, []);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-lg">
        <h2 className="text-lg font-semibold text-slate-900">HIPAA Consent</h2>
        <p className="mt-2 text-sm text-slate-600">
          By continuing, you agree to the use and disclosure of your health information to manage your benefits.
        </p>
        <button
          className="mt-4 w-full rounded-full bg-sky-500 px-4 py-2 text-sm text-white hover:bg-sky-600"
          onClick={() => {
            setOpen(false);
            onAccept();
          }}
        >
          I Agree
        </button>
      </div>
    </div>
  );
}
