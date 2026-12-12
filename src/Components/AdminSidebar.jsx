
"use client";

import Link from "next/link";
import Image from "next/image";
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
  BarChart3,
  BadgeDollarSign,
  Bell,
  Settings,
} from "lucide-react";

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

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
      name: "BBPS",
      path: "/admin/bbps",
      icon: FileText,
    },
    {
      name: "DMT",
      path: "/admin/dmt",
      icon: Landmark,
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
      name: "Reports",
      path: "/admin/reports",
      icon: BarChart3,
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

  const handleLogout = () => {
    localStorage.removeItem("admin");
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminData");

    router.replace("/admin/login");
  };

  const isActive = (path) => {
    if (path === "/admin/dashboard") {
      return pathname === path;
    }

    return pathname === path || pathname.startsWith(path + "/");
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setOpen(true)}
        aria-label="Open sidebar"
        className="fixed left-5 top-5 z-50 rounded-2xl bg-blue-600 p-3 text-white shadow-xl lg:hidden"
      >
        <Menu size={24} />
      </button>

      {/* Mobile Overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed left-0 top-0 z-50 flex h-screen w-[290px]
          flex-col overflow-y-auto border-r border-white/10
          bg-[#0f172a] p-6 shadow-2xl
          transition-transform duration-300
          lg:sticky lg:translate-x-0
          ${
            open
              ? "translate-x-0"
              : "-translate-x-full"
          }
        `}
      >
        {/* Logo */}
        <div className="flex items-center justify-between">
          <Link
            href="/admin/dashboard"
            onClick={() => setOpen(false)}
            className="flex items-center"
          >
            <Image
              src="/log.png"
              alt="RechargeF"
              width={170}
              height={45}
              className="object-contain"
              priority
            />
          </Link>

          <button
            onClick={() => setOpen(false)}
            aria-label="Close sidebar"
            className="text-white lg:hidden"
          >
            <X size={28} />
          </button>
        </div>

        {/* Admin Profile */}
        <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-5">
          <p className="text-sm text-gray-400">
            Admin Panel
          </p>

          <h2 className="mt-1 text-2xl font-black text-white">
            RechargeF
          </h2>

          <div className="mt-3 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-green-400" />
            <span className="text-xs text-green-400">
              Management Console
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="mt-8 flex-1 space-y-2">
          <p className="mb-4 px-4 text-xs font-bold uppercase tracking-widest text-gray-500">
            Main Menu
          </p>

          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={() => setOpen(false)}
                className={`
                  flex items-center gap-4 rounded-2xl
                  px-5 py-3.5 transition-all duration-200
                  ${
                    active
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-900/30"
                      : "text-gray-300 hover:bg-white/10 hover:text-white"
                  }
                `}
              >
                <Icon size={20} />

                <span className="text-base font-medium">
                  {item.name}
                </span>

                {active && (
                  <span className="ml-auto h-2 w-2 rounded-full bg-white" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="mt-8 border-t border-white/10 pt-6">
          <button
            onClick={handleLogout}
            className="
              flex w-full items-center gap-4 rounded-2xl
              bg-red-500/10 px-5 py-4 font-semibold
              text-red-400 transition
              hover:bg-red-500/20
            "
          >
            <LogOut size={20} />
            Logout
          </button>

          <p className="mt-5 text-center text-xs text-gray-500">
            RechargeF Admin © 2026
          </p>
        </div>
      </aside>
    </>
  );
}
