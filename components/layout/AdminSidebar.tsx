import Link from "next/link";

const links = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/plans", label: "Plans" },
  { href: "/admin/members", label: "Members" },
  { href: "/admin/claims", label: "Claims" },
  { href: "/admin/providers", label: "Providers" },
  { href: "/admin/analytics", label: "Analytics" },
  { href: "/admin/compliance", label: "Compliance" },
  { href: "/admin/compliance/audit-log", label: "Audit Log" },
];

export default function AdminSidebar() {
  return (
    <aside className="hidden lg:flex lg:w-64 lg:flex-col border-r border-slate-200 bg-white">
      <div className="p-6">
        <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Admin</p>
        <h2 className="mt-2 text-lg font-semibold text-slate-900">BeamCare</h2>
      </div>
      <nav className="flex-1 px-4 pb-6">
        <div className="flex flex-col gap-2">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">
              {link.label}
            </Link>
          ))}
        </div>
      </nav>
    </aside>
  );
}
