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
} from "lucide-react";

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("admin");
    router.push("/admin/login");
  };

  
const menuItems = [
  {
    name: "Dashboard",
    path: "/admin/dashboard",
    icon: <LayoutDashboard size={20} />,
  },
  {
    name: "Users",
    path: "/admin/users",
    icon: <Users size={20} />,
  },
  {
    name: "Recharges",
    path: "/admin/recharges",
    icon: <Smartphone size={20} />,
  },
  {
    name: "Commission",
    path: "/admin/commission",
    icon: <BadgeDollarSign size={20} />,
  },
  {
    name: "BBPS",
    path: "/admin/bbps",
    icon: <FileText size={20} />,
  },
  {
    name: "DMT",
    path: "/admin/dmt",
    icon: <Landmark size={20} />,
  },
  {
    name: "Wallet",
    path: "/admin/wallet",
    icon: <Wallet size={20} />,
  },
  {
    name: "Transactions",
    path: "/admin/transactions",
    icon: <Receipt size={20} />,
  },
  {
    name: "Reports",
    path: "/admin/reports",
    icon: <BarChart3 size={20} />,
  },
];


  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed left-5 top-5 z-50 rounded-2xl bg-blue-600 p-3 text-white shadow-xl lg:hidden"
      >
        <Menu size={24} />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 h-screen w-[290px] overflow-y-auto border-r border-white/10 bg-[#0f172a] p-6 shadow-2xl transition-all duration-300 lg:static
        ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div className="flex items-center justify-between">
          <Link href="/admin/dashboard" className="flex items-center">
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
            className="text-white lg:hidden"
          >
            <X size={28} />
          </button>
        </div>

        <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-5">
          <p className="text-sm text-gray-400">Admin Panel</p>
          <h2 className="mt-1 text-2xl font-black text-white">
            RechargeF
          </h2>
        </div>

        <nav className="mt-8 space-y-3">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              href={item.path}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-4 rounded-2xl px-5 py-4 transition-all duration-300 ${
                pathname === item.path
                  ? "bg-blue-600 text-white shadow-lg"
                  : "text-gray-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              {item.icon}
              <span className="text-lg font-medium">{item.name}</span>
            </Link>
          ))}
        </nav>

        <button
          onClick={handleLogout}
          className="mt-12 flex w-full items-center gap-4 rounded-2xl bg-red-500/10 px-5 py-4 font-semibold text-red-400 transition hover:bg-red-500/20"
        >
          <LogOut size={20} />
          Logout
        </button>
      </aside>
    </>
  );
}