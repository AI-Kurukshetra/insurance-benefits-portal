"use client";

import { Download, FileText } from "lucide-react";
import type { ClaimReceipt } from "../../lib/types";
import { formatFileSize } from "../../lib/utils";
import FileUpload from "../shared/FileUpload";

interface ClaimReceiptsListProps {
  receipts: ClaimReceipt[];
  onUpload: (file: File) => Promise<void>;
  isUploading?: boolean;
}

export default function ClaimReceiptsList({ receipts, onUpload, isUploading }: ClaimReceiptsListProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">Receipts</h3>
        {isUploading && <span className="text-xs text-slate-500">Uploading</span>}
      </div>
      <FileUpload onUpload={onUpload} />
      <div className="space-y-3">
        {receipts.length === 0 ? (
          <p className="text-sm text-slate-500">No receipts uploaded yet.</p>
        ) : (
          receipts.map((receipt) => (
            <div key={receipt.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900">{receipt.file_name}</p>
                  <p className="text-xs text-slate-500">{formatFileSize(receipt.file_size)}</p>
                </div>
              </div>
              <a
                href={receipt.file_url}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-600"
                target="_blank"
                rel="noreferrer"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </a>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
