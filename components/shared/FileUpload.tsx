"use client";

import { useState } from "react";
import MobileFileCapture from "./MobileFileCapture";

export default function FileUpload({ onUpload }: { onUpload: (file: File) => Promise<void> }) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFile = async (file: File) => {
    setLoading(true);
    setError(null);
    try {
      await onUpload(file);
    } catch {
      setError("Oops - upload failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-dashed border-slate-200 bg-white p-4">
      <MobileFileCapture onFileSelect={handleFile} />
      <div className="mt-4">
        <input
          type="file"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />
      </div>
      {loading && <p className="mt-2 text-xs text-slate-500">Uploading...</p>}
      {error && <p className="mt-2 text-xs text-rose-500">{error}</p>}
    </div>
  );
}
