"use client";

import Link from "next/link";
import Image from "next/image";

import {
  usePathname,
  useRouter,
} from "next/navigation";

import {
  useState,
  useEffect,
} from "react";

import {
  LayoutDashboard,
  Smartphone,
  Wallet,
  Receipt,
  Menu,
  X,
  LogOut,
  Landmark,
  FileText,
} from "lucide-react";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    router.push("/login");
  };

  const menuItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: <LayoutDashboard size={20} />,
    },
    {
      name: "Recharge",
      path: "/recharge",
      icon: <Smartphone size={20} />,
    },
    {
      name: "DMT",
      path: "/dmt",
      icon: <Landmark size={20} />,
    },
    {
      name: "BBPS",
      path: "/bbps",
      icon: <FileText size={20} />,
    },
    {
      name: "Wallet",
      path: "/wallet",
      icon: <Wallet size={20} />,
    },
    {
      name: "Transactions",
      path: "/transactions",
      icon: <Receipt size={20} />,
    },
  ];

  return (
    <>
      {/* Mobile Toggle */}
      <button
        onClick={() => setOpen(true)}
        className="fixed top-5 left-5 z-50 md:hidden bg-blue-600 text-white p-3 rounded-2xl shadow-xl"
      >
        <Menu size={24} />
      </button>

      {/* Overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:static top-0 left-0 z-50 h-screen w-[290px]
        bg-[#0f172a] border-r border-white/10 p-6
        transition-all duration-300 shadow-2xl overflow-y-auto

        ${
          open
            ? "translate-x-0"
            : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* Top */}
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center">
            {/* <Image
              src="/log.png"
              alt="Fitpe "
              width={170}
              height={45}
              className="object-contain"
              priority
            /> */}
          </Link>

          <button
            onClick={() => setOpen(false)}
            className="md:hidden text-white"
          >
            <X size={28} />
          </button>
        </div>

        {/* Wallet Box */}
        <div className="mt-8 bg-white/5 border border-white/10 rounded-3xl p-5">
          <p className="text-gray-400 text-sm">
            Wallet Balance
          </p>

          <h2 className="text-white text-3xl font-black mt-1">
            ₹ {user?.wallet || 0}
          </h2>
        </div>

        {/* Menu */}
        <nav className="mt-8 space-y-3">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              href={item.path}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300

              ${
                pathname === item.path
                  ? "bg-blue-600 text-white shadow-lg"
                  : "text-gray-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              {item.icon}

              <span className="font-medium text-lg">
                {item.name}
              </span>
            </Link>
          ))}
        </nav>

        

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-4 bg-red-500/10 text-red-400 hover:bg-red-500/20 transition w-full px-5 py-4 rounded-2xl mt-12 font-semibold"
        >
          <LogOut size={20} />

          Logout
        </button>
      </aside>
    </>
  );
}