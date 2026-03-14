import Link from "next/link";

export default function DashboardTopbar({ title }: { title?: string }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
      <h1 className="text-lg font-semibold text-slate-900">{title ?? "Dashboard"}</h1>
      <Link href="/notifications" className="text-sm text-slate-600">Notifications</Link>
    </div>
  );
}
