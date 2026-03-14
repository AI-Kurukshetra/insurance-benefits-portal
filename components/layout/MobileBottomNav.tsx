import Link from "next/link";

const links = [
  { href: "/dashboard", label: "Home" },
  { href: "/claims", label: "Claims" },
  { href: "/id-card", label: "ID" },
  { href: "/profile", label: "Profile" },
];

export default function MobileBottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white lg:hidden">
      <div className="mx-auto flex max-w-md items-center justify-around px-4 py-2">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="text-xs text-slate-600">
            {link.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
