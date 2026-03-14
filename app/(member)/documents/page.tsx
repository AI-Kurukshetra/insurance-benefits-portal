"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import EmptyState from "@/components/shared/EmptyState";
import FileUpload from "@/components/shared/FileUpload";
import { TableSkeleton } from "@/components/shared/Skeletons";
import { useDeleteDocument, useDocuments, useUploadDocument } from "@/hooks/useDocuments";
import { formatDate, formatFileSize } from "@/lib/utils";

const CATEGORIES = [
  { value: "policy", label: "Policy" },
  { value: "eob", label: "EOB" },
  { value: "claim_attachment", label: "Claim Attachment" },
  { value: "id_card", label: "ID Card" },
  { value: "general", label: "General" },
  { value: "compliance", label: "Compliance" },
];

export default function DocumentsPage() {
  const { data, isLoading, error, refetch } = useDocuments();
  const { mutateAsync: uploadDocument, isPending } = useUploadDocument();
  const { mutateAsync: deleteDocument } = useDeleteDocument();
  const [name, setName] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]?.value ?? "policy");

  const planDocs = data?.data.plan_docs ?? [];
  const uploads = data?.data.uploads ?? [];

  const totalDocs = useMemo(() => planDocs.length + uploads.length, [planDocs.length, uploads.length]);

  const handleUpload = async (file: File) => {
    if (!name.trim()) {
      toast.error("Enter a document name first");
      return;
    }
    try {
      await uploadDocument({ name: name.trim(), category, file });
      setName("");
      toast.success("Document uploaded");
    } catch (err) {
      toast.error("Upload failed. Please try again.");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDocument(id);
      toast.success("Document deleted");
    } catch (err) {
      toast.error("Unable to delete document");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Documents</h1>
        <p className="mt-1 text-sm text-slate-500">Access policy documents and your uploaded files.</p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Upload a document</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div>
            <label className="text-xs font-semibold text-slate-500">Document name</label>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              placeholder="EOB March 2026"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500">Category</label>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              {CATEGORIES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-3">
            <FileUpload onUpload={handleUpload} />
            {isPending && <p className="mt-2 text-xs text-slate-500">Uploading…</p>}
          </div>
        </div>
      </div>

      {isLoading && <TableSkeleton rows={4} />}

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          Unable to load documents. <button onClick={() => refetch()} className="underline">Retry</button>
        </div>
      )}

      {!isLoading && !error && totalDocs === 0 && (
        <EmptyState title="No documents yet" description="Upload your first document to keep records organized." />
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">Plan documents</h2>
          {planDocs.length === 0 ? (
            <p className="text-sm text-slate-500">No plan documents available yet.</p>
          ) : (
            planDocs.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">{doc.name}</h3>
                  <p className="text-xs text-slate-500">{doc.category.toUpperCase()}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400">{formatDate(doc.uploaded_at)}</p>
                  <a href={doc.file_url} className="text-xs text-sky-600" target="_blank" rel="noreferrer">View</a>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">Your uploads</h2>
          {uploads.length === 0 ? (
            <p className="text-sm text-slate-500">No uploads yet.</p>
          ) : (
            uploads.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">{doc.name}</h3>
                  <p className="text-xs text-slate-500">
                    {doc.category.toUpperCase()} · {formatFileSize(doc.file_size)}
                  </p>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <a href={doc.file_url} className="text-sky-600" target="_blank" rel="noreferrer">View</a>
                  <button
                    onClick={() => handleDelete(doc.id)}
                    className="text-rose-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

