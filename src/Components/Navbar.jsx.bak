"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Menu,
  X,
  Wallet,
  LogOut,
  LayoutDashboard,
  Smartphone,
  ReceiptText,
  Receipt,
  Tv,
  Send,
  Plus,
  ChevronRight,
} from "lucide-react";

/* ---------- static data ---------- */

const NAV_LINKS = [
  { name: "Recharge", href: "/recharge", icon: Smartphone },
  { name: "Wallet", href: "/wallet", icon: Wallet },
  { name: "Transactions", href: "/transactions", icon: ReceiptText },
];

const SERVICES = [
  { name: "Mobile", href: "/recharge", icon: Smartphone, tint: "bg-sky-100 text-sky-700" },
  { name: "DTH", href: "/dth", icon: Tv, tint: "bg-rose-100 text-rose-700" },
  { name: "Bills", href: "/bbps", icon: Receipt, tint: "bg-emerald-100 text-emerald-700" },
  { name: "Transfer", href: "/dmt", icon: Send, tint: "bg-amber-100 text-amber-700" },
];

/* ---------- component ---------- */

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

  // Keep user + wallet fresh: on mount, route change, tab focus, other tabs
  useEffect(() => {
    loadUser();
    window.addEventListener("storage", loadUser);
    window.addEventListener("focus", loadUser);

    return () => {
      window.removeEventListener("storage", loadUser);
      window.removeEventListener("focus", loadUser);
    };
  }, [loadUser, pathname]);

  // Close the menu after navigating
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Escape closes the menu, and the page behind it doesn't scroll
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

  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname?.startsWith(href);

  const balance = Number(user?.wallet || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const displayName = (user?.name || user?.fullName || "").trim();
  const initial = displayName ? displayName[0].toUpperCase() : "U";

  return (
    <>
    <header className="sticky top-0 z-50 border-b border-[#E3E7F1] bg-white/90 backdrop-blur">
  <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-5 lg:h-[76px] lg:px-8">
         {/* LOGO */}
<Link href="/" className="flex shrink-0 items-center gap-2 sm:gap-2.5">
  <Image
    src="/log.png"
    alt="RechargeF"
    width={220}
    height={220}
    className="h-14 w-14 object-contain sm:h-16 sm:w-16 lg:h-20 lg:w-20"
    priority
  />
  <span className="flex flex-col leading-none">
    <span className="flex items-center font-[family-name:var(--font-brand)] text-[15px] font-extrabold tracking-tight text-[#0B1437] sm:text-base lg:text-lg">
  Recharge
  <span className="relative ml-0.5 inline-block -skew-x-12 rounded-[5px] bg-[#C6F432] px-1.5 text-[#0B1437]">
    <span className="inline-block skew-x-12">F</span>
  </span>
</span>
    <span className="mt-1 hidden text-[8px] font-semibold uppercase tracking-[0.3em] text-slate-400 sm:block">
      Fast &bull; Simple
    </span>
  </span>
</Link>

          {/* DESKTOP LINKS */}
          <nav
            aria-label="Main"
            className="hidden items-center gap-1 lg:flex"
          >
            <Link
              href="/#services"
              className="rounded-full px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-[#F3F5FA] hover:text-[#0B1437]"
            >
              Services
            </Link>

            {user &&
              NAV_LINKS.map(({ name, href, icon: Icon }) => {
                const active = isActive(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                      active
                        ? "bg-[#0B1437] text-white"
                        : "text-slate-600 hover:bg-[#F3F5FA] hover:text-[#0B1437]"
                    }`}
                  >
                    <Icon size={16} />
                    {name}
                  </Link>
                );
              })}
          </nav>

          {/* DESKTOP ACTIONS */}
          <div className="hidden items-center gap-3 lg:flex">
            {user ? (
              <>
                <Link
                  href="/wallet"
                  className="flex items-center gap-3 rounded-full bg-[#F3F5FA] py-1.5 pl-1.5 pr-4 ring-1 ring-[#E3E7F1] transition hover:ring-[#C6CCE0]"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#C6F432] text-[#0B1437]">
                    <Plus size={16} strokeWidth={3} />
                  </span>
                  <span className="leading-tight">
                    <span className="block text-[11px] font-medium text-slate-500">
                      Wallet
                    </span>
                    <span className="block text-sm font-extrabold text-[#0B1437]">
                      ₹{balance}
                    </span>
                  </span>
                </Link>

                <Link
                  href="/dashboard"
                  className="flex items-center gap-2 rounded-full bg-[#0B1437] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#16225A] active:scale-[0.97]"
                >
                  <LayoutDashboard size={16} />
                  Dashboard
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Log out"
                  title="Log out"
                  className="flex h-10 w-10 items-center justify-center rounded-full text-slate-500 ring-1 ring-[#E3E7F1] transition hover:bg-red-50 hover:text-red-600 hover:ring-red-100"
                >
                  <LogOut size={17} />
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-full px-5 py-2.5 text-sm font-bold text-[#0B1437] transition hover:bg-[#F3F5FA]"
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  className="flex items-center gap-1 rounded-full bg-[#0B1437] py-2.5 pl-5 pr-4 text-sm font-bold text-white transition hover:bg-[#16225A] active:scale-[0.97]"
                >
                  Get started
                  <ChevronRight size={16} />
                </Link>
              </>
            )}
          </div>

          {/* MOBILE / TABLET ACTIONS */}
          <div className="flex items-center gap-2 lg:hidden">
            {user ? (
              <Link
                href="/wallet"
                className="flex items-center gap-1.5 rounded-full bg-[#F3F5FA] px-3 py-2 text-sm font-extrabold text-[#0B1437] ring-1 ring-[#E3E7F1] active:scale-95"
              >
                <Wallet size={15} className="text-[#3A4BD1]" />₹{balance}
              </Link>
            ) : (
              <Link
                href="/login"
                className="rounded-full px-3 py-2 text-sm font-bold text-[#0B1437]"
              >
                Login
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-sheet"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0B1437] text-white active:scale-95"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE BOTTOM SHEET (sits outside the header so blur doesn't trap it) */}
      <div
        className={`fixed inset-0 z-[60] lg:hidden ${
          menuOpen ? "" : "pointer-events-none"
        }`}
        aria-hidden={!menuOpen}
      >
        {/* backdrop */}
        <button
          type="button"
          tabIndex={menuOpen ? 0 : -1}
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
          className={`absolute inset-0 bg-[#0B1437]/50 transition-opacity duration-300 ${
            menuOpen ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* sheet */}
        <div
          id="mobile-sheet"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={`absolute inset-x-0 bottom-0 max-h-[88vh] overflow-y-auto rounded-t-[28px] bg-[#F3F5FA] px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-3 shadow-2xl transition-transform duration-300 ease-out ${
            menuOpen ? "translate-y-0" : "translate-y-full"
          }`}
        >
          <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-[#D5DAE8]" />

          <div className="mb-4 flex items-center justify-between">
            {user ? (
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0B1437] text-base font-bold text-white">
                  {initial}
                </span>
                <div className="leading-tight">
                  <p className="font-extrabold text-[#0B1437]">
                    {displayName || "Your account"}
                  </p>
                  <p className="text-sm text-slate-500">
                    {user?.mobile || user?.phone || user?.email || ""}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-lg font-extrabold text-[#0B1437]">Menu</p>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-600 ring-1 ring-[#E3E7F1] active:scale-95"
            >
              <X size={20} />
            </button>
          </div>

          {/* wallet summary */}
          {user && (
            <div className="mb-4 flex items-center justify-between rounded-3xl bg-[#0B1437] p-5 text-white">
              <div>
                <p className="text-sm text-slate-300">Wallet balance</p>
                <p className="mt-1 text-3xl font-black tracking-tight">
                  ₹{balance}
                </p>
              </div>

              <Link
                href="/wallet"
                className="flex items-center gap-1.5 rounded-2xl bg-[#C6F432] px-4 py-3 text-sm font-extrabold text-[#0B1437] active:scale-95"
              >
                <Plus size={16} strokeWidth={3} />
                Add money
              </Link>
            </div>
          )}

          {/* services */}
          <p className="mb-2 text-sm font-bold text-slate-500">Services</p>
          <div className="grid grid-cols-4 gap-2">
            {SERVICES.map(({ name, href, icon: Icon, tint }) => (
              <Link
                key={name}
                href={href}
                className="flex flex-col items-center gap-2 rounded-2xl bg-white px-1 py-3 ring-1 ring-[#E3E7F1] active:scale-95"
              >
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${tint}`}
                >
                  <Icon size={22} />
                </span>
                <span className="text-xs font-bold text-[#0B1437]">{name}</span>
              </Link>
            ))}
          </div>

          {user ? (
            <>
              <div className="mt-4 overflow-hidden rounded-2xl bg-white ring-1 ring-[#E3E7F1]">
                {[
                  ...NAV_LINKS,
                  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
                ].map(({ name, href, icon: Icon }, i) => {
                  const active = isActive(href);
                  return (
                    <Link
                      key={href}
                      href={href}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center justify-between px-4 py-3.5 active:bg-[#F3F5FA] ${
                        i > 0 ? "border-t border-[#EEF0F6]" : ""
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon
                          size={19}
                          className={active ? "text-[#3A4BD1]" : "text-slate-500"}
                        />
                        <span
                          className={`font-semibold ${
                            active ? "text-[#3A4BD1]" : "text-[#0B1437]"
                          }`}
                        >
                          {name}
                        </span>
                      </span>
                      <ChevronRight size={18} className="text-slate-400" />
                    </Link>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-red-50 py-3.5 font-bold text-red-600 ring-1 ring-red-100 active:scale-[0.98]"
              >
                <LogOut size={18} />
                Log out
              </button>
            </>
          ) : (
            <div className="mt-5 grid grid-cols-2 gap-3">
              <Link
                href="/login"
                className="rounded-2xl border border-[#D5DAE8] bg-white py-3.5 text-center font-bold text-[#0B1437] active:scale-[0.98]"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-2xl bg-[#0B1437] py-3.5 text-center font-bold text-white active:scale-[0.98]"
              >
                Create account
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}