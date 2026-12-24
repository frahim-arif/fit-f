
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import {
  LayoutDashboard,
  Users,
  Smartphone,
  Wallet,
  Receipt,
  Menu,
  X,
  LogOut,
  Landmark,
  FileText,
  Bell,
  Settings,
  BadgeDollarSign,
  ShieldCheck,
} from "lucide-react";

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("admin");
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminData");

    router.replace("/admin/login");
  };

  const menuItems = [
    {
      name: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Users",
      path: "/admin/users",
      icon: Users,
    },
    {
      name: "Recharges",
      path: "/admin/recharges",
      icon: Smartphone,
    },
    {
      name: "Commission",
      path: "/admin/commission",
      icon: BadgeDollarSign,
    },
    {
      name: "DMT Services",
      path: "/admin/dmt",
      icon: Landmark,
    },
    {
      name: "BBPS Services",
      path: "/admin/bbps",
      icon: FileText,
    },
    {
      name: "Wallet",
      path: "/admin/wallet",
      icon: Wallet,
    },
    {
      name: "Transactions",
      path: "/admin/transactions",
      icon: Receipt,
    },
    {
      name: "Notifications",
      path: "/admin/notifications",
      icon: Bell,
    },
    {
      name: "Settings",
      path: "/admin/settings",
      icon: Settings,
    },
  ];

  const isActive = (path) => {
    if (path === "/admin/dashboard") {
      return pathname === path;
    }

    return pathname === path || pathname.startsWith(`${path}/`);
  };

  return (
    <>
      {/* MOBILE MENU BUTTON */}
      <button
        onClick={() => setOpen(true)}
        className="fixed left-4 top-4 z-[60] rounded-xl bg-blue-600 p-3 text-white shadow-lg lg:hidden"
        aria-label="Open admin menu"
      >
        <Menu size={23} />
      </button>

      {/* MOBILE OVERLAY */}
      {open && (
        <div
          className="fixed inset-0 z-[55] bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`
          fixed left-0 top-0 z-[60] flex h-screen w-[280px]
          flex-col overflow-y-auto border-r border-white/10
          bg-[#0f172a] p-5 shadow-2xl
          transition-transform duration-300
          lg:sticky lg:top-0 lg:translate-x-0
          ${open ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* FITPE BRAND */}
        <div className="flex items-center justify-between">
          <Link
            href="/admin/dashboard"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-2xl font-extrabold text-white shadow-lg">
              F
            </div>

            <div>
              <h1 className="text-2xl font-extrabold tracking-wide text-white">
                FITPE
              </h1>
              <p className="text-[10px] tracking-widest text-blue-300">
                RECHARGE PLATFORM
              </p>
            </div>
          </Link>

          <button
            onClick={() => setOpen(false)}
            className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close admin menu"
          >
            <X size={23} />
          </button>
        </div>

        {/* ADMIN CONTROL CENTER */}
        <div className="mt-8 rounded-2xl border border-blue-400/20 bg-gradient-to-br from-blue-600/20 to-indigo-600/10 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
              <ShieldCheck size={23} />
            </div>

            <div>
              <p className="text-xs font-semibold tracking-wider text-blue-300">
                ADMIN CONTROL CENTER
              </p>
              <h2 className="mt-1 text-lg font-bold text-white">
                FITPE
              </h2>
              <p className="text-xs text-gray-400">
                Administrator
              </p>
            </div>
          </div>
        </div>

        {/* MENU HEADING */}
        <div className="mb-3 mt-8 flex items-center justify-between px-2">
          <p className="text-xs font-bold uppercase tracking-[2px] text-gray-500">
            Main Menu
          </p>

          <span className="rounded-md bg-white/10 px-2 py-1 text-[10px] font-semibold text-gray-400">
            {menuItems.length}
          </span>
        </div>

        {/* NAVIGATION */}
        <nav className="flex-1 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={() => setOpen(false)}
                className={`
                  group flex items-center gap-3 rounded-xl
                  px-4 py-3.5 transition-all duration-200
                  ${
                    active
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-900/30"
                      : "text-gray-400 hover:bg-white/10 hover:text-white"
                  }
                `}
              >
                <Icon
                  size={20}
                  className={
                    active
                      ? "text-white"
                      : "text-gray-400 group-hover:text-blue-400"
                  }
                />

                <span className="text-sm font-semibold">
                  {item.name}
                </span>

                {active && (
                  <span className="ml-auto h-2 w-2 rounded-full bg-white" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* LOGOUT */}
        <div className="mt-6 border-t border-white/10 pt-5">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl border border-red-500/10 bg-red-500/10 px-4 py-3.5 text-red-400 transition hover:bg-red-500/20 hover:text-red-300"
          >
            <LogOut size={20} />
            <span className="text-sm font-semibold">
              Logout
            </span>
          </button>

          <p className="mt-4 text-center text-[11px] text-gray-600">
            FITPE Admin Panel
          </p>
        </div>
      </aside>
    </>
  );
}
