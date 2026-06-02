"use client";
import { useSession, signOut } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Recycle, LayoutDashboard, Truck, CreditCard, Users, LogOut, Menu, ChevronRight
} from "lucide-react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  const role = session?.user?.role;

  const navLinks = role === "admin"
    ? [
        { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
        { href: "/dashboard/admin/pickups", label: "Pickups", icon: Truck },
        { href: "/dashboard/admin/users", label: "Users", icon: Users },
        { href: "/dashboard/admin/payments", label: "Payments", icon: CreditCard },
      ]
    : role === "psp"
    ? [
        { href: "/dashboard/psp", label: "Dashboard", icon: LayoutDashboard },
        { href: "/dashboard/psp/pickups", label: "Pickups", icon: Truck },
        { href: "/dashboard/psp/earnings", label: "Earnings", icon: CreditCard },
      ]
    : [
        { href: "/dashboard/client", label: "Dashboard", icon: LayoutDashboard },
        { href: "/dashboard/client/pickups", label: "My Pickups", icon: Truck },
        { href: "/dashboard/client/payments", label: "Payments", icon: CreditCard },
      ];

  return (
    <div className="min-h-screen bg-gray-50 md:flex">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-gray-200 bg-white/95 px-4 py-3 backdrop-blur md:hidden">
        <Link href="/" className="flex items-center gap-2">
          <Recycle className="h-6 w-6 text-primary-600" />
          <span className="text-base font-bold text-gray-900">WasteCollect</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileNavOpen((open) => !open)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-700 transition-colors hover:bg-gray-50"
          aria-label={mobileNavOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileNavOpen}
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {mobileNavOpen ? (
        <button
          type="button"
          aria-label="Close navigation overlay"
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 z-30 bg-gray-900/40 md:hidden"
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 bg-white border-r border-gray-200 flex flex-col transform transition-transform duration-200 ease-out md:static md:translate-x-0 md:w-60 ${
          mobileNavOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="flex items-center justify-between border-b border-gray-100 p-4 md:justify-start">
          <Link href="/" className="flex items-center gap-2" onClick={() => setMobileNavOpen(false)}>
            <Recycle className="h-6 w-6 text-primary-600" />
            <span className="font-bold text-gray-900">WasteCollect</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 md:hidden"
            aria-label="Close navigation menu"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navLinks.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (pathname.startsWith(href + "/") && href !== "/dashboard/" + role);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileNavOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-primary-50 text-primary-700"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-gray-100 p-3">
          <div className="mb-1 px-3 py-2">
            <p className="truncate text-sm font-medium text-gray-900">{session?.user?.name}</p>
            <p className="text-xs text-gray-500 capitalize">{role} · {session?.user?.localGovernment}</p>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-600 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto md:ml-0">
        <div className="h-full md:pl-0">{children}</div>
      </main>
    </div>
  );
}
