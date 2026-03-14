"use client";

import { useEffect, useMemo, useState } from "react";
import type { ClaimReceipt } from "../../lib/types";

export default function MobileFileCapture({ onFileSelect }: { onFileSelect: (file: File) => void }) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const touch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    setIsMobile(touch);
  }, []);

  const inputId = useMemo(() => `file-${Math.random().toString(36).slice(2)}`, []);

  if (!isMobile) return null;

  return (
    <div className="flex gap-3">
      <label className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-center text-sm">
        
        <input
          id={inputId}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onFileSelect(file);
          }}
        />
        Take Photo
      </label>
      <label className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-center text-sm">
        <input
          type="file"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onFileSelect(file);
          }}
        />
        Browse Files
      </label>
    </div>
  );
}

export function FilePreview({ receipt }: { receipt: ClaimReceipt }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm">
      <div>
        <p className="font-medium text-slate-700">{receipt.file_name}</p>
        <p className="text-xs text-slate-400">{receipt.file_type.toUpperCase()}</p>
      </div>
      <a className="text-sky-600" href={receipt.file_url} target="_blank" rel="noreferrer">
        View
      </a>
    </div>
  );
}
