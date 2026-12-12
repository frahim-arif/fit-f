
"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import AdminSidebar from "../../../Components/AdminSidebar";

import {
  BarChart3,
  Users,
  Wallet,
  Smartphone,
  Landmark,
  Receipt,
  TrendingUp,
  BadgeDollarSign,
  RefreshCw,
  AlertCircle,
  Activity,
} from "lucide-react";

const API = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://rechargeb.onrender.com/api"
).replace(/\/$/, "");

function getAdminToken() {
  if (typeof window === "undefined") return "";

  const directToken = localStorage.getItem("adminToken");
  if (directToken) return directToken;

  try {
    const admin = JSON.parse(localStorage.getItem("admin") || "{}");
    return admin.token || "";
  } catch {
    return localStorage.getItem("token") || "";
  }
}

function formatMoney(value) {
  return Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function AdminReportsPage() {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = getAdminToken();

      if (!token) {
        setError("Admin session not found. Please login again.");
        setStats({});
        return;
      }

      const res = await axios.get(`${API}/admin/stats`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.data?.success === false) {
        throw new Error(res.data.message || "Reports load nahi ho sake.");
      }

      setStats(res.data?.stats || res.data?.data?.stats || {});
    } catch (err) {
      console.error("Reports Fetch Error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Reports load nahi ho sake. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const cards = [
    {
      title: "Total Users",
      value: Number(stats.totalUsers || 0).toLocaleString("en-IN"),
      icon: Users,
      gradient: "from-blue-500 to-indigo-600",
    },
    {
      title: "Total Transactions",
      value: Number(stats.totalTransactions || 0).toLocaleString("en-IN"),
      icon: BadgeDollarSign,
      gradient: "from-pink-500 to-rose-600",
    },
    {
      title: "Recharge Amount",
      value: `₹${formatMoney(stats.totalRechargeAmount)}`,
      icon: Smartphone,
      gradient: "from-cyan-500 to-sky-600",
    },
    {
      title: "DMT Amount",
      value: `₹${formatMoney(stats.totalDmtAmount)}`,
      icon: Landmark,
      gradient: "from-purple-500 to-violet-600",
    },
    {
      title: "BBPS Amount",
      value: `₹${formatMoney(stats.totalBbpsAmount)}`,
      icon: Receipt,
      gradient: "from-orange-500 to-amber-600",
    },
    {
      title: "Wallet Balance",
      value: `₹${formatMoney(stats.totalWalletBalance)}`,
      icon: Wallet,
      gradient: "from-green-500 to-emerald-600",
    },
    {
      title: "Recharge Profit",
      value: `₹${formatMoney(stats.totalRechargeProfit)}`,
      icon: TrendingUp,
      gradient: "from-teal-500 to-emerald-600",
    },
    {
      title: "Total Revenue",
      value: `₹${formatMoney(stats.totalRevenue)}`,
      icon: BarChart3,
      gradient: "from-slate-700 to-slate-950",
    },
  ];

  const totalVolume =
    Number(stats.totalRechargeAmount || 0) +
    Number(stats.totalDmtAmount || 0) +
    Number(stats.totalBbpsAmount || 0);

  return (
    <div className="min-h-screen bg-[#f4f7fe] lg:flex">
      <AdminSidebar />

      <div className="min-w-0 flex-1">
        {/* HEADER */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-100 bg-white px-4 shadow-sm sm:px-6 lg:px-9">
          <div>
            <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
              Reports & Analytics
            </h2>
            <p className="hidden text-xs text-slate-500 sm:block">
              RechargeF business summary and revenue overview
            </p>
          </div>

          <button
            onClick={fetchReports}
            disabled={loading}
            title="Refresh Reports"
            className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />
          </button>
        </header>

        <main className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-9">
          {/* PAGE TITLE */}
          <div className="mb-7">
            <p className="text-sm font-medium text-blue-600">
              Admin / Reports
            </p>

            <h1 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">
              Reports & Analytics
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Monitor RechargeF business performance and revenue.
            </p>
          </div>

          {/* ERROR */}
          {error && (
            <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <AlertCircle
                  size={21}
                  className="mt-0.5 text-red-600"
                />

                <div>
                  <p className="font-semibold text-red-700">
                    Unable to load reports
                  </p>
                  <p className="mt-1 text-sm text-red-600">
                    {error}
                  </p>
                </div>
              </div>

              <button
                onClick={fetchReports}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Try Again
              </button>
            </div>
          )}

          {/* LOADING */}
          {loading ? (
            <div className="mt-10 rounded-3xl border border-slate-100 bg-white p-10 text-center shadow-sm">
              <RefreshCw
                size={32}
                className="mx-auto animate-spin text-blue-600"
              />

              <p className="mt-4 text-sm font-medium text-slate-500">
                Loading reports...
              </p>
            </div>
          ) : !error ? (
            <>
              {/* STAT CARDS */}
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {cards.map((card) => {
                  const Icon = card.icon;

                  return (
                    <div
                      key={card.title}
                      className={`rounded-3xl bg-gradient-to-r ${card.gradient} p-6 text-white shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-xl`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold opacity-90">
                          {card.title}
                        </p>

                        <div className="rounded-xl bg-white/15 p-3">
                          <Icon size={23} />
                        </div>
                      </div>

                      <h2 className="mt-7 break-words text-2xl font-black sm:text-3xl">
                        {card.value}
                      </h2>
                    </div>
                  );
                })}
              </div>

              {/* BUSINESS OVERVIEW */}
              <section className="mt-8 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                    <Activity size={23} />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                      Business Overview
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Combined business volume and financial summary
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-3">
                  <div className="rounded-2xl bg-slate-50 p-5">
                    <p className="text-sm font-medium text-slate-500">
                      Total Volume
                    </p>

                    <h3 className="mt-3 break-words text-2xl font-black text-slate-900 sm:text-3xl">
                      ₹{formatMoney(totalVolume)}
                    </h3>

                    <p className="mt-2 text-xs text-slate-400">
                      Recharge + DMT + BBPS
                    </p>
                  </div>

                  <div className="rounded-2xl bg-green-50 p-5">
                    <p className="text-sm font-medium text-slate-500">
                      Current Wallet Holding
                    </p>

                    <h3 className="mt-3 break-words text-2xl font-black text-green-600 sm:text-3xl">
                      ₹{formatMoney(stats.totalWalletBalance)}
                    </h3>

                    <p className="mt-2 text-xs text-slate-400">
                      Total user wallet balance
                    </p>
                  </div>

                  <div className="rounded-2xl bg-blue-50 p-5">
                    <p className="text-sm font-medium text-slate-500">
                      Owner Revenue
                    </p>

                    <h3 className="mt-3 break-words text-2xl font-black text-blue-600 sm:text-3xl">
                      ₹{formatMoney(stats.totalRevenue)}
                    </h3>

                    <p className="mt-2 text-xs text-slate-400">
                      Reported owner revenue
                    </p>
                  </div>
                </div>
              </section>
            </>
          ) : null}

          {/* FOOTER */}
          <p className="mt-8 text-center text-xs text-slate-400">
            RechargeF Admin Panel
          </p>
        </main>
      </div>
    </div>
  );
}
