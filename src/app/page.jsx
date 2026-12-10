"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../Components/Navbar";

import {
  Smartphone,
  Tv,
  Receipt,
  Send,
  ShieldCheck,
  Zap,
  Wallet,
  Plus,
  Eye,
  EyeOff,
  RefreshCw,
  ChevronRight,
  History,
  House,
  UserRound,
  CheckCircle2,
  Landmark,
} from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

/* ---------- static data ---------- */

const SERVICES = [
  { title: "Mobile", desc: "Jio, Airtel, Vi, BSNL", icon: Smartphone, href: "/recharge", tint: "bg-sky-100 text-sky-700" },
  { title: "DTH", desc: "Tata Play, Dish TV", icon: Tv, href: "/dth", tint: "bg-rose-100 text-rose-700" },
  { title: "Bills", desc: "Electricity, gas, water", icon: Receipt, href: "/bbps", tint: "bg-emerald-100 text-emerald-700" },
  { title: "Transfer", desc: "To any bank account", icon: Send, href: "/dmt", tint: "bg-amber-100 text-amber-700" },
];

const HIGHLIGHTS = [
  { icon: Zap, title: "Instant", text: "Done in seconds" },
  { icon: ShieldCheck, title: "Secure", text: "Every payment logged" },
  { icon: Landmark, title: "BBPS ready", text: "All bills, one place" },
];

const BENEFITS = [
  "Recharge & BBPS bills",
  "Domestic money transfer",
  "Admin dashboard & reports",
  "Full wallet history",
];

const TABS = [
  { label: "Home", href: "/", icon: House },
  { label: "Recharge", href: "/recharge", icon: Smartphone },
  { label: "Wallet", href: "/wallet", icon: Wallet },
  { label: "History", href: "/transactions", icon: History },
  { label: "Account", href: "/dashboard", icon: UserRound },
];

const CARD_PATTERN = {
  backgroundImage:
    "repeating-linear-gradient(135deg, rgba(255,255,255,0.045) 0 1px, transparent 1px 12px), linear-gradient(135deg, #3D0A52 0%, #6E1179 55%, #B8127F 100%)",
};

/* ---------- page ---------- */

export default function HomePage() {
  const pathname = usePathname();

  const [user, setUser] = useState(null);
  const [walletBalance, setWalletBalance] = useState(null);
  const [walletLoading, setWalletLoading] = useState(true);
  const [walletError, setWalletError] = useState(false);
  const [hideBalance, setHideBalance] = useState(false);

  // Load logged-in user and actual wallet balance
  const fetchHomeData = useCallback(async () => {
    try {
      const storedUser = localStorage.getItem("user");
      const token = localStorage.getItem("token");

      if (!storedUser) {
        setUser(null);
        setWalletBalance(null);
        setWalletLoading(false);
        setWalletError(false);
        return;
      }

      let parsedUser;

      try {
        parsedUser = JSON.parse(storedUser);
      } catch {
        localStorage.removeItem("user");
        setUser(null);
        setWalletBalance(null);
        setWalletLoading(false);
        return;
      }

      setUser(parsedUser);

      if (!token) {
        setWalletBalance(null);
        setWalletLoading(false);
        return;
      }

      setWalletLoading(true);
      setWalletError(false);

      const response = await axios.get(`${API}/wallet/balance`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data?.success === false) {
        throw new Error("Wallet balance could not be loaded");
      }

      const balance = Number(
        response.data?.wallet ?? response.data?.balance ?? 0
      );

      if (!Number.isFinite(balance)) {
        throw new Error("Invalid wallet balance received");
      }

      setWalletBalance(balance);

      // Update local user cache with the latest balance
      const updatedUser = { ...parsedUser, wallet: balance };
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
    } catch (error) {
      console.error("Home Wallet Error:", error);
      setWalletBalance(null);
      setWalletError(true);

      if (error.response?.status === 401) {
        setUser(null);
      }
    } finally {
      setWalletLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHomeData();

    const handleFocus = () => fetchHomeData();
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [fetchHomeData]);

  const formattedBalance =
    walletBalance === null
      ? "—"
      : walletBalance.toLocaleString("en-IN", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });

  const firstName = (user?.name || user?.fullName || "").trim().split(" ")[0];
  const greeting = user ? `Hi${firstName ? `, ${firstName}` : ""}` : "Welcome";

  const statusLabel = walletLoading
    ? "Updating"
    : walletError
    ? "Offline"
    : user
    ? "Live"
    : "Guest";

  return (
    <main className="min-h-screen bg-[#F7F2FA] pb-24 text-[#35084A] md:pb-0">
      <Navbar />

      <div className="mx-auto max-w-5xl px-4 pt-3 md:px-6 md:pt-7">
        <div className="grid gap-4 lg:grid-cols-[320px_1fr] lg:gap-6">
          {/* ---------------- LEFT: WALLET ---------------- */}
          <aside className="space-y-2.5 lg:sticky lg:top-[88px] lg:self-start">
            <section
              style={CARD_PATTERN}
              className="relative overflow-hidden rounded-[22px] bg-[#55105F] p-4 text-white shadow-[0_18px_40px_-20px_rgba(85,16,95,0.75)]"
            >
              <div className="pointer-events-none absolute -right-10 -top-14 h-36 w-36 rounded-full bg-[#FFB35C]/25 blur-3xl" />

              <div className="relative flex items-center justify-between">
                <p className="text-[11px] font-semibold text-slate-300">
                  {greeting} · Wallet
                </p>

                <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      walletError
                        ? "bg-red-400"
                        : user
                        ? "bg-[#FFB35C]"
                        : "bg-slate-400"
                    }`}
                  />
                  {statusLabel}
                </span>
              </div>

              <div className="relative mt-3 flex items-center gap-2">
                {walletLoading ? (
                  <div className="h-8 w-36 animate-pulse rounded-lg bg-white/10" />
                ) : (
                  <p className="break-all text-[28px] font-black leading-none tracking-tight">
                    {hideBalance ? "₹ ••••" : `₹${formattedBalance}`}
                  </p>
                )}

                {user && (
                  <button
                    type="button"
                    onClick={() => setHideBalance((v) => !v)}
                    aria-label={hideBalance ? "Show balance" : "Hide balance"}
                    className="rounded-full bg-white/10 p-1.5 text-slate-200 transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFB35C]"
                  >
                    {hideBalance ? <Eye size={13} /> : <EyeOff size={13} />}
                  </button>
                )}
              </div>

              {walletError && (
                <button
                  type="button"
                  onClick={fetchHomeData}
                  className="relative mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-red-200 underline-offset-4 hover:underline"
                >
                  <RefreshCw size={11} />
                  Couldn&apos;t load balance. Tap to retry
                </button>
              )}

              {!user && (
                <p className="relative mt-2 text-[11px] text-slate-300">
                  Log in to see your balance and start paying.
                </p>
              )}

              <div className="relative mt-3.5 grid grid-cols-2 gap-2">
                <Link
                  href={user ? "/wallet" : "/login"}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-[#FFB35C] py-2 text-[13px] font-extrabold text-[#35084A] transition active:scale-[0.97]"
                >
                  <Plus size={14} strokeWidth={3} />
                  Add money
                </Link>

                <Link
                  href={user ? "/recharge" : "/register"}
                  className="flex items-center justify-center rounded-xl border border-white/20 py-2 text-[13px] font-bold transition hover:bg-white/10 active:scale-[0.97]"
                >
                  {user ? "Recharge" : "Sign up"}
                </Link>
              </div>
            </section>

            <Link
              href={user ? "/transactions" : "/login"}
              className="flex items-center justify-between rounded-2xl bg-white px-3.5 py-2.5 ring-1 ring-[#EBDDF1] transition active:scale-[0.98]"
            >
              <span className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FBE8F4] text-[#B8127F]">
                  <History size={16} />
                </span>
                <span className="leading-tight">
                  <span className="block text-[13px] font-bold">
                    Transaction history
                  </span>
                  <span className="block text-[11px] text-slate-500">
                    Recharge, bills & transfers
                  </span>
                </span>
              </span>
              <ChevronRight className="text-slate-400" size={16} />
            </Link>
          </aside>

          {/* ---------------- RIGHT: CONTENT ---------------- */}
          <div className="space-y-5">
            {/* SERVICES */}
            <section id="services" className="scroll-mt-24">
              <h2 className="mb-2 text-sm font-extrabold md:text-base">
                Pay & recharge
              </h2>

              <div className="grid grid-cols-4 gap-2 md:gap-3">
                {SERVICES.map(({ title, desc, icon: Icon, href, tint }) => (
                  <Link
                    key={title}
                    href={href}
                    className="flex flex-col items-center gap-1.5 rounded-2xl bg-white px-1 py-2.5 text-center ring-1 ring-[#EBDDF1] transition hover:shadow-md active:scale-95 md:items-start md:gap-2 md:p-3.5 md:text-left"
                  >
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl md:h-10 md:w-10 ${tint}`}
                    >
                      <Icon size={18} />
                    </span>

                    <span>
                      <span className="block text-[11px] font-extrabold md:text-[13px]">
                        {title}
                      </span>
                      <span className="mt-0.5 hidden text-[11px] leading-4 text-slate-500 md:block">
                        {desc}
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
            </section>

            {/* HIGHLIGHTS: compact strip */}
            <section className="grid grid-cols-3 gap-2">
              {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
                <div
                  key={title}
                  className="flex flex-col items-center gap-1.5 rounded-2xl bg-white px-2 py-3 text-center ring-1 ring-[#EBDDF1] md:flex-row md:gap-2.5 md:px-3 md:text-left"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#55105F] text-[#FFB35C]">
                    <Icon size={15} />
                  </span>
                  <span className="leading-tight">
                    <span className="block text-xs font-extrabold">
                      {title}
                    </span>
                    <span className="mt-0.5 hidden text-[11px] text-slate-500 md:block">
                      {text}
                    </span>
                  </span>
                </div>
              ))}
            </section>

            {/* WALLET SYSTEM */}
            <section className="rounded-2xl bg-white p-4 ring-1 ring-[#EBDDF1] md:p-5">
              <h2 className="text-sm font-extrabold md:text-base">
                One wallet for everything
              </h2>
              <p className="mt-1 max-w-md text-xs leading-5 text-slate-500 md:text-[13px]">
                Every recharge, bill and transfer is paid from your wallet, so
                you always know what you spent.
              </p>

              <ul className="mt-3 grid grid-cols-2 gap-2">
                {BENEFITS.map((text) => (
                  <li
                    key={text}
                    className="flex items-center gap-2 rounded-xl bg-[#F7F2FA] px-2.5 py-2"
                  >
                    <CheckCircle2
                      size={14}
                      className="shrink-0 text-emerald-600"
                    />
                    <span className="text-[11px] font-semibold leading-4 md:text-xs">
                      {text}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-3 grid grid-cols-2 gap-2 sm:flex">
                <Link
                  href={user ? "/dashboard" : "/register"}
                  className="rounded-xl bg-[#55105F] px-4 py-2 text-center text-[13px] font-bold text-white transition active:scale-[0.97]"
                >
                  {user ? "Open dashboard" : "Create account"}
                </Link>
                <Link
                  href={user ? "/wallet" : "/login"}
                  className="rounded-xl border border-[#DEC9E7] px-4 py-2 text-center text-[13px] font-bold transition hover:bg-[#F7F2FA] active:scale-[0.97]"
                >
                  {user ? "Add money" : "Login"}
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* FOOTER (desktop) */}
      <footer className="mt-10 hidden border-t border-[#EBDDF1] bg-white py-5 md:block">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-6 px-6">
          <div className="flex items-center gap-3">
            <Image
              src="/log.png"
              alt="RechargeF"
              width={32}
              height={32}
              className="h-8 w-auto"
            />
            <p className="max-w-xs text-xs leading-5 text-slate-500">
              India&apos;s smart recharge, BBPS and money transfer platform.
            </p>
          </div>

          <nav className="flex items-center gap-5 text-xs font-semibold text-slate-600">
            <Link href="/" className="hover:text-[#B8127F]">Home</Link>
            <Link href="/recharge" className="hover:text-[#B8127F]">Recharge</Link>
            <Link href="/bbps" className="hover:text-[#B8127F]">BBPS</Link>
            <Link href="/wallet" className="hover:text-[#B8127F]">Wallet</Link>
            <Link href="/contact" className="hover:text-[#B8127F]">Contact</Link>
          </nav>
        </div>

        <p className="mx-auto mt-3 max-w-5xl px-6 text-[11px] text-slate-400">
          © 2026 RechargeF. All rights reserved. Made in India.
        </p>
      </footer>

      {/* MOBILE FLOATING TAB BAR */}
      <nav
        aria-label="Quick navigation"
        className="fixed inset-x-4 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 md:hidden"
      >
        <ul className="mx-auto flex max-w-xs items-center justify-between rounded-full bg-[#55105F] p-1 shadow-[0_12px_30px_-8px_rgba(85,16,95,0.6)]">
          {TABS.map(({ label, href, icon: Icon }) => {
            const active = pathname === href;
            const needsLogin = !user && href !== "/" && href !== "/recharge";

            return (
              <li key={label}>
                <Link
                  href={needsLogin ? "/login" : href}
                  aria-label={label}
                  aria-current={active ? "page" : undefined}
                  className={`flex h-10 items-center justify-center gap-1.5 rounded-full transition-all duration-200 active:scale-95 ${
                    active
                      ? "bg-[#FFB35C] px-3.5 text-[#35084A]"
                      : "w-10 text-slate-300"
                  }`}
                >
                  <Icon size={18} />
                  {active && (
                    <span className="text-[11px] font-extrabold">{label}</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </main>
  );
}