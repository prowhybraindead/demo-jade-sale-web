"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

interface AdminSidebarProps {
  adminName?: string;
  adminEmail?: string;
}

const navItems = [
  { href: "/admin", label: "Dashboard", icon: "dashboard" },
  { href: "/admin/products", label: "Products", icon: "inventory_2" },
  { href: "/admin/orders", label: "Orders", icon: "shopping_bag" },
  { href: "/admin/customers", label: "Customers", icon: "group" },
  { href: "/admin/settings", label: "Settings", icon: "settings" },
];

export default function AdminSidebar({
  adminName = "Admin User",
  adminEmail,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-stone-50 flex flex-col h-screen py-8 px-6 z-50">
      <div className="mb-10">
        <div className="flex items-center gap-3">
          <Image
            src="/jade-logo.svg"
            alt="The Jade Narrative logo"
            width={40}
            height={40}
            className="h-10 w-10 rounded-full shadow-sm shadow-emerald-900/15"
          />
          <h1
            className="text-xl font-bold text-emerald-900 tracking-tight"
            style={{ fontFamily: "var(--font-headline)" }}
          >
            The Jade Narrative
          </h1>
        </div>
        <p
          className="font-light text-stone-500 text-xs mt-1 italic"
          style={{ fontFamily: "var(--font-headline)" }}
        >
          Management Suite
        </p>
      </div>

      <nav className="flex-1 space-y-2">
        {navItems.map((item) => {
          const isActive =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 transition-all duration-300 text-sm ${
                isActive
                  ? "text-emerald-800 font-bold border-r-4 border-emerald-700 bg-emerald-50/50"
                  : "text-stone-500 hover:text-emerald-700 hover:bg-emerald-50"
              }`}
            >
              <span
                className="material-symbols-outlined"
                style={
                  isActive
                    ? { fontVariationSettings: "'FILL' 1, 'wght' 400" }
                    : undefined
                }
              >
                {item.icon}
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-6 border-t border-stone-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-800 font-bold text-sm">
            {adminName.charAt(0).toUpperCase()}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-bold text-on-surface truncate">
              {adminName}
            </span>
            <span className="text-[10px] text-stone-500 uppercase tracking-widest">
              Quản trị viên
            </span>
            {adminEmail && (
              <span className="text-[10px] text-stone-500 truncate">
                {adminEmail}
              </span>
            )}
          </div>
        </div>

        <button
          onClick={handleSignOut}
          className="mt-4 w-full rounded-md border border-stone-200 px-3 py-2 text-xs font-semibold uppercase tracking-widest text-stone-600 transition hover:border-emerald-400 hover:text-emerald-700"
        >
          Đăng xuất
        </button>
      </div>
    </aside>
  );
}
