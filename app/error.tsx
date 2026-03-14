"use client";

import { useEffect } from "react";

export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="max-w-md rounded-2xl bg-white p-8 shadow-lg text-center">
        <h1 className="text-2xl font-semibold text-slate-900">Something went wrong</h1>
        <p className="mt-3 text-slate-600">We hit an unexpected error. Please try again.</p>
        <button
          className="mt-6 inline-flex items-center justify-center rounded-full bg-sky-500 px-5 py-2 text-white hover:bg-sky-600"
          onClick={() => reset()}
        >
          Try again
        </button>
      </div>
    </div>
  );
}
