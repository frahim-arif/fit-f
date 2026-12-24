"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../Components/Navbar";
import {
  Smartphone, Tv, Receipt, Send, ShieldCheck, Zap, Wallet, Plus, Eye, EyeOff,
  RefreshCw, ChevronRight, History, House, UserRound,
} from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "https://fit-b.onrender.com/api";

/* Fitpe colours (logo se): navy #0A1270, blue #0B45F5, orange #FF7A00, red #FF3D0A */
const ORANGE = "bg-gradient-to-br from-[#FF9A0A] to-[#FF3D0A]";

const SERVICES = [
  { title: "Mobile", icon: Smartphone, href: "/recharge" },
  { title: "DTH", icon: Tv, href: "/dth" },
  { title: "Bills", icon: Receipt, href: "/bbps" },
  { title: "Transfer", icon: Send, href: "/dmt" },
];

const PROMISES = [
  { icon: Zap, title: "Fast recharge", text: "Jio, Airtel, Vi aur BSNL, kuch hi seconds mein." },
  { icon: ShieldCheck, title: "Safe payments", text: "Har payment ka record aapki history mein." },
  { icon: Wallet, title: "Ek wallet", text: "Recharge, bills aur money transfer, sab yahin se." },
];

const TABS = [
  { label: "Home", href: "/", icon: House },
  { label: "Wallet", href: "/wallet", icon: Wallet },
  { label: "Recharge", href: "/recharge", icon: Zap, main: true },
  { label: "History", href: "/transactions", icon: History },
  { label: "Account", href: "/dashboard", icon: UserRound },
];

export default function HomePage() {
  const pathname = usePathname();

  const [user, setUser] = useState(null);
  const [walletBalance, setWalletBalance] = useState(null);
  const [walletLoading, setWalletLoading] = useState(true);
  const [walletError, setWalletError] = useState(false);
  const [hideBalance, setHideBalance] = useState(false);

  const fetchHomeData = useCallback(async () => {
    try {
      const storedUser = localStorage.getItem("user");
      const token = localStorage.getItem("token");

      if (!storedUser) {
        setUser(null);
        setWalletBalance(null);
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
        return;
      }

      setUser(parsedUser);

      if (!token) {
        setWalletBalance(null);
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

      const balance = Number(response.data?.wallet ?? response.data?.balance ?? 0);
      if (!Number.isFinite(balance)) {
        throw new Error("Invalid wallet balance received");
      }

      setWalletBalance(balance);
      const updatedUser = { ...parsedUser, wallet: balance };
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
    } catch (error) {
      console.error("Home Wallet Error:", error);
      setWalletBalance(null);
      setWalletError(true);
      if (error.response?.status === 401) setUser(null);
    } finally {
      setWalletLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHomeData();
    window.addEventListener("focus", fetchHomeData);
    return () => window.removeEventListener("focus", fetchHomeData);
  }, [fetchHomeData]);

  const formattedBalance =
    walletBalance === null
      ? "—"
      : walletBalance.toLocaleString("en-IN", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });

  const firstName = (user?.name || user?.fullName || "").trim().split(" ")[0];
  const greeting = user ? `Hi${firstName ? `, ${firstName}` : ""}` : "Welcome to Fitpe";
  const linkFor = (href) => (user || href === "/" || href === "/recharge" ? href : "/login");

  return (
    <main className="min-h-screen bg-[#F3F6FF] pb-28 text-[#0A1270] md:pb-0">
      <Navbar />

      {/* HERO */}
      <header className="relative overflow-hidden rounded-b-[36px] bg-gradient-to-br from-[#0A1270] via-[#0B45F5] to-[#5B16D6] px-5 pb-20 pt-6 text-white md:pb-24 md:pt-10">
        {/* speed lines, logo wale */}
        <div aria-hidden="true" className="absolute right-0 top-7 flex flex-col items-end gap-2.5 opacity-40">
          <span className="h-1.5 w-28 rounded-l-full bg-white" />
          <span className="h-1.5 w-40 rounded-l-full bg-[#FF9A0A]" />
          <span className="h-1.5 w-20 rounded-l-full bg-white" />
        </div>
        <div className="relative mx-auto max-w-3xl">
          <p className="text-xs font-semibold text-blue-100">{greeting}</p>
          <h1 className="mt-1 max-w-[16rem] text-2xl font-black italic leading-tight md:max-w-none md:text-4xl">
            Stay connected, always.
          </h1>
        </div>
      </header>

      <div className="relative mx-auto -mt-14 max-w-3xl space-y-5 px-4">
        {/* WALLET */}
        <section className="rounded-3xl bg-white p-4 shadow-[0_20px_40px_-22px_rgba(11,69,245,0.55)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold text-slate-500">Wallet balance</p>
              <div className="mt-1 flex items-center gap-2">
                {walletLoading ? (
                  <div className="h-8 w-32 animate-pulse rounded-lg bg-blue-100" />
                ) : (
                  <p className="text-3xl font-black tracking-tight">
                    {hideBalance ? "₹ ••••" : `₹${formattedBalance}`}
                  </p>
                )}
                {user && (
                  <button
                    type="button"
                    onClick={() => setHideBalance((v) => !v)}
                    aria-label={hideBalance ? "Show balance" : "Hide balance"}
                    className="rounded-full p-1.5 text-[#0B45F5] hover:bg-blue-50"
                  >
                    {hideBalance ? <Eye size={16} /> : <EyeOff size={16} />}
                  </button>
                )}
              </div>
            </div>
            <Link
              href={user ? "/wallet" : "/login"}
              className={`flex items-center gap-1 rounded-full ${ORANGE} px-4 py-2.5 text-[13px] font-extrabold text-white active:scale-95`}
            >
              <Plus size={15} strokeWidth={3} />
              Add money
            </Link>
          </div>

          {walletError && (
            <button
              type="button"
              onClick={fetchHomeData}
              className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-red-600"
            >
              <RefreshCw size={12} />
              Balance load nahi hua. Dobara try karein
            </button>
          )}

          {!user && (
            <p className="mt-2 text-xs text-slate-500">
              <Link href="/login" className="font-bold text-[#0B45F5]">Login</Link> karein ya{" "}
              <Link href="/register" className="font-bold text-[#0B45F5]">account banayein</Link>.
            </p>
          )}

          {/* SERVICES */}
          <div id="services" className="mt-4 grid scroll-mt-24 grid-cols-4 border-t border-blue-50 pt-4">
            {SERVICES.map(({ title, icon: Icon, href }) => (
              <Link key={title} href={href} className="flex flex-col items-center gap-1.5 active:scale-95">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#0B45F5] to-[#0A1270] text-white ring-4 ring-blue-50">
                  <Icon size={20} />
                </span>
                <span className="text-xs font-bold">{title}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* HISTORY */}
        <Link
          href={user ? "/transactions" : "/login"}
          className="flex items-center justify-between rounded-2xl border-l-4 border-[#FF7A00] bg-white px-4 py-3"
        >
          <span>
            <span className="block text-sm font-extrabold">Transaction history</span>
            <span className="block text-xs text-slate-500">Recharge, bills aur transfers</span>
          </span>
          <ChevronRight size={18} className="text-[#FF7A00]" />
        </Link>

        {/* PROMISES */}
        <section className="px-1">
          <h2 className="mb-3 text-base font-black">Fitpe kyun?</h2>
          <ul className="grid gap-4 md:grid-cols-3">
            {PROMISES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-3">
                <Icon size={22} className="shrink-0 text-[#FF7A00]" />
                <span>
                  <span className="block text-sm font-extrabold">{title}</span>
                  <span className="block text-xs leading-5 text-slate-600">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* FOOTER (desktop) */}
      <footer className="mt-12 hidden bg-[#0A1270] py-6 text-blue-100 md:block">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <Image src="/fitpe-logo.png" alt="Fitpe" width={44} height={44} className="rounded-xl" />
            <p className="text-xs">© 2026 Fitpe. Made in India.</p>
          </div>
          <nav className="flex gap-5 text-xs font-semibold">
            <Link href="/recharge">Recharge</Link>
            <Link href="/bbps">BBPS</Link>
            <Link href="/wallet">Wallet</Link>
            <Link href="/contact">Contact</Link>
          </nav>
        </div>
      </footer>

      {/* MOBILE TAB BAR */}
      <nav
        aria-label="Quick navigation"
        className="fixed inset-x-0 bottom-0 z-40 rounded-t-3xl bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-12px_rgba(10,18,112,0.35)] md:hidden"
      >
        <ul className="grid grid-cols-5 items-end py-2">
          {TABS.map(({ label, href, icon: Icon, main }) => {
            const active = pathname === href;
            return (
              <li key={label}>
                <Link
                  href={linkFor(href)}
                  aria-current={active ? "page" : undefined}
                  className={`flex flex-col items-center gap-1 text-[10px] font-bold ${
                    active ? "text-[#0B45F5]" : "text-slate-500"
                  }`}
                >
                  {main ? (
                    <span className={`-mt-7 flex h-14 w-14 items-center justify-center rounded-full ${ORANGE} text-white ring-4 ring-white`}>
                      <Icon size={24} />
                    </span>
                  ) : (
                    <Icon size={20} />
                  )}
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </main>
  );
}