"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Menu, X, Wallet, LogOut, LayoutDashboard, Smartphone, ReceiptText,
  Receipt, Tv, Send, Plus, ChevronRight,
} from "lucide-react";

const ORANGE = "bg-gradient-to-br from-[#FF9A0A] to-[#FF3D0A]";
const BLUE = "bg-gradient-to-br from-[#0B45F5] to-[#0A1270]";

const NAV_LINKS = [
  { name: "Recharge", href: "/recharge", icon: Smartphone },
  { name: "Wallet", href: "/wallet", icon: Wallet },
  { name: "Transactions", href: "/transactions", icon: ReceiptText },
];

const SERVICES = [
  { name: "Mobile", href: "/recharge", icon: Smartphone },
  { name: "DTH", href: "/dth", icon: Tv },
  { name: "Bills", href: "/bbps", icon: Receipt },
  { name: "Transfer", href: "/dmt", icon: Send },
];

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();

  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const loadUser = useCallback(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      setUser(null);
      return;
    }
    try {
      setUser(JSON.parse(storedUser));
    } catch {
      localStorage.removeItem("user");
      setUser(null);
    }
  }, []);

  useEffect(() => {
    loadUser();
    window.addEventListener("storage", loadUser);
    window.addEventListener("focus", loadUser);
    return () => {
      window.removeEventListener("storage", loadUser);
      window.removeEventListener("focus", loadUser);
    };
  }, [loadUser, pathname]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    setMenuOpen(false);
    router.push("/login");
  };

  const isActive = (href) => pathname?.startsWith(href);

  const balance = Number(user?.wallet || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const displayName = (user?.name || user?.fullName || "").trim();
  const initial = displayName ? displayName[0].toUpperCase() : "U";

  return (
    <>
      <header className="sticky top-0 z-50 bg-white shadow-[0_6px_20px_-14px_rgba(10,18,112,0.5)]">
        {/* logo jaisi blue-orange line */}
        <div className="h-1 bg-gradient-to-r from-[#0A1270] via-[#0B45F5] to-[#FF7A00]" />

        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 lg:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <Image
              src="/log.png"
              alt=""
              width={48}
              height={48}
              className="h-12 w-12 rounded-xl object-contain"
              priority
            />
            <span className="flex flex-col leading-none">
              <span className="text-2xl font-black italic tracking-tight text-[#0A1270]">
                Fit<span className="text-[#FF5A0A]">pe</span>
              </span>
              <span className="mt-0.5 text-[10px] font-bold italic text-[#0B45F5]">
                Recharge
              </span>
            </span>
          </Link>

          {/* DESKTOP LINKS */}
          <nav aria-label="Main" className="hidden items-center gap-6 lg:flex">
            <Link href="/#services" className="text-sm font-bold text-slate-600 hover:text-[#0B45F5]">
              Services
            </Link>
            {user &&
              NAV_LINKS.map(({ name, href }) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={isActive(href) ? "page" : undefined}
                  className={`border-b-[3px] py-2 text-sm font-bold ${
                    isActive(href)
                      ? "border-[#FF7A00] text-[#0A1270]"
                      : "border-transparent text-slate-600 hover:text-[#0B45F5]"
                  }`}
                >
                  {name}
                </Link>
              ))}
          </nav>

          {/* DESKTOP ACTIONS */}
          <div className="hidden items-center gap-3 lg:flex">
            {user ? (
              <>
                <Link
                  href="/wallet"
                  className="flex items-center gap-2 rounded-full border-2 border-blue-100 py-1 pl-4 pr-1 text-sm font-extrabold text-[#0A1270]"
                >
                  ₹{balance}
                  <span className={`flex h-8 w-8 items-center justify-center rounded-full text-white ${ORANGE}`}>
                    <Plus size={16} strokeWidth={3} />
                  </span>
                </Link>
                <Link
                  href="/dashboard"
                  className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-white ${BLUE}`}
                >
                  <LayoutDashboard size={16} />
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Log out"
                  title="Log out"
                  className="flex h-10 w-10 items-center justify-center rounded-full text-slate-500 hover:bg-red-50 hover:text-red-600"
                >
                  <LogOut size={18} />
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="px-3 text-sm font-bold text-[#0A1270]">
                  Login
                </Link>
                <Link href="/register" className={`rounded-full px-5 py-2.5 text-sm font-bold text-white ${ORANGE}`}>
                  Get started
                </Link>
              </>
            )}
          </div>

          {/* MOBILE ACTIONS */}
          <div className="flex items-center gap-2 lg:hidden">
            {user ? (
              <Link
                href="/wallet"
                className="flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-2 text-sm font-extrabold text-[#0A1270]"
              >
                <Wallet size={15} className="text-[#FF5A0A]" />₹{balance}
              </Link>
            ) : (
              <Link href="/login" className={`rounded-full px-4 py-2 text-sm font-bold text-white ${ORANGE}`}>
                Login
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-drawer"
              className="flex h-10 w-10 items-center justify-center text-[#0A1270]"
            >
              <Menu size={26} />
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE SIDE DRAWER */}
      <div
        className={`fixed inset-0 z-[60] lg:hidden ${menuOpen ? "visible" : "invisible"}`}
        style={{ transition: "visibility 0.3s" }}
      >
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
          className={`absolute inset-0 bg-[#0A1270]/60 transition-opacity duration-300 ${
            menuOpen ? "opacity-100" : "opacity-0"
          }`}
        />

        <div
          id="mobile-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={`absolute inset-y-0 right-0 w-[84%] max-w-sm overflow-y-auto bg-white transition-transform duration-300 ${
            menuOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          {/* drawer header */}
          <div className="rounded-bl-[36px] bg-gradient-to-br from-[#0A1270] via-[#0B45F5] to-[#5B16D6] p-5 text-white">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <span className={`flex h-11 w-11 items-center justify-center rounded-full font-black ${ORANGE}`}>
                  {initial}
                </span>
                <div className="leading-tight">
                  <p className="font-extrabold">
                    {user ? displayName || "Your account" : "Welcome to Fitpe"}
                  </p>
                  <p className="text-xs text-blue-100">
                    {user?.mobile || user?.phone || user?.email || ""}
                  </p>
                </div>
              </div>
              <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu">
                <X size={22} />
              </button>
            </div>

            {user && (
              <div className="mt-5 flex items-end justify-between">
                <div>
                  <p className="text-xs text-blue-100">Wallet balance</p>
                  <p className="text-2xl font-black">₹{balance}</p>
                </div>
                <Link href="/wallet" className={`rounded-full px-4 py-2 text-xs font-extrabold ${ORANGE}`}>
                  Add money
                </Link>
              </div>
            )}
          </div>

          <div className="p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
            <div className="grid grid-cols-4 gap-2">
              {SERVICES.map(({ name, href, icon: Icon }) => (
                <Link key={name} href={href} className="flex flex-col items-center gap-1.5">
                  <span className={`flex h-12 w-12 items-center justify-center rounded-full text-white ${BLUE}`}>
                    <Icon size={20} />
                  </span>
                  <span className="text-xs font-bold text-[#0A1270]">{name}</span>
                </Link>
              ))}
            </div>

            {user ? (
              <>
                <div className="mt-5 divide-y divide-blue-50 border-y border-blue-50">
                  {[...NAV_LINKS, { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard }].map(
                    ({ name, href, icon: Icon }) => (
                      <Link
                        key={href}
                        href={href}
                        aria-current={isActive(href) ? "page" : undefined}
                        className={`flex items-center justify-between py-3.5 font-bold ${
                          isActive(href) ? "text-[#FF5A0A]" : "text-[#0A1270]"
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <Icon size={19} />
                          {name}
                        </span>
                        <ChevronRight size={18} className="text-slate-400" />
                      </Link>
                    )
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-full border-2 border-red-100 py-3 font-bold text-red-600"
                >
                  <LogOut size={18} />
                  Log out
                </button>
              </>
            ) : (
              <div className="mt-6 space-y-3">
                <Link href="/register" className={`block rounded-full py-3 text-center font-bold text-white ${ORANGE}`}>
                  Create account
                </Link>
                <Link href="/login" className="block rounded-full border-2 border-blue-100 py-3 text-center font-bold text-[#0A1270]">
                  Login
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}