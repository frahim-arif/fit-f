
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import {
  LayoutDashboard,
  Users,
  Wallet,
  Smartphone,
  Settings,
  Bell,
  Menu,
  X,
  TrendingUp,
  LogOut,
  Landmark,
  Receipt,
  RefreshCw,
  ArrowUpRight,
  Activity,
  ShieldCheck,
  CalendarDays,
  ChevronRight,
  CircleDollarSign,
  Search,
  BadgeDollarSign,
  CreditCard,
} from "lucide-react";

const API =
  process.env.NEXT_PUBLIC_API_URL || "https://rechargeb.onrender.com/api";

const formatMoney = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const formatDate = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function AdminDashboardPage() {
  const router = useRouter();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [adminName, setAdminName] = useState("Admin");

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalTransactions: 0,
    totalRechargeAmount: 0,
    totalRechargeProfit: 0,
    totalDmtAmount: 0,
    totalBbpsAmount: 0,
    totalWalletBalance: 0,
    totalRevenue: 0,
  });

  const [history, setHistory] = useState([]);

  const [providerBalance, setProviderBalance] = useState(null);
  const [providerBalanceLoading, setProviderBalanceLoading] =
    useState(false);
  const [providerBalanceError, setProviderBalanceError] = useState("");
  const [providerBalanceUpdatedAt, setProviderBalanceUpdatedAt] =
    useState(null);

const getAdminToken = () => {
  if (typeof window === "undefined") return "";

  const directToken =
    localStorage.getItem("adminToken") ||
    localStorage.getItem("token");

  if (directToken) return directToken;

  try {
    const adminData = JSON.parse(
      localStorage.getItem("adminData") || "{}"
    );

    return adminData?.token || "";
  } catch {
    return "";
  }
};

  const fetchProviderBalance = useCallback(async (token) => {
    setProviderBalanceLoading(true);
    setProviderBalanceError("");

    try {
      const res = await axios.get(
        `${API}/recharge/provider-balance`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.data?.success) {
        setProviderBalance(res.data.balance ?? null);
        setProviderBalanceUpdatedAt(new Date());
      } else {
        setProviderBalanceError(
          res.data?.message || "Provider balance fetch nahi ho saka."
        );
      }
    } catch (err) {
      setProviderBalanceError(
        err.response?.data?.message ||
          "Provider balance fetch nahi ho saka."
      );
    } finally {
      setProviderBalanceLoading(false);
    }
  }, []);

  const fetchDashboard = useCallback(async (showRefresh = false) => {
    if (typeof window === "undefined") return;

    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const rawAdmin = localStorage.getItem("admin");

      if (!rawAdmin) {
        router.replace("/admin/login");
        return;
      }

      const adminData = JSON.parse(rawAdmin);
      setAdminName(adminData?.name || adminData?.username || "Admin");

      const token = getAdminToken();

      if (!token) {
        setError("Admin session nahi mila. Dobara login karein.");
        return;
      }

      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      const [statsRes, historyRes] = await Promise.all([
        axios.get(`${API}/admin/stats`, config),
        axios.get(`${API}/admin/recharges`, config),
      ]);

      const data = statsRes.data?.stats || statsRes.data || {};

      setStats({
        totalUsers: Number(data.totalUsers) || 0,
        totalTransactions: Number(data.totalTransactions) || 0,
        totalRechargeAmount: Number(data.totalRechargeAmount) || 0,
        totalRechargeProfit: Number(data.totalRechargeProfit) || 0,
        totalDmtAmount: Number(data.totalDmtAmount) || 0,
        totalBbpsAmount: Number(data.totalBbpsAmount) || 0,
        totalWalletBalance: Number(data.totalWalletBalance) || 0,
        totalRevenue: Number(data.totalRevenue) || 0,
      });

      setHistory(
        Array.isArray(historyRes.data?.recharges)
          ? historyRes.data.recharges
          : []
      );

      await fetchProviderBalance(token);
    } catch (err) {
      if (
        err.response?.status === 401 ||
        err.response?.status === 403
      ) {
        setError("Admin session expire ho gaya. Dobara login karein.");
      } else {
        setError(
          err.response?.data?.message ||
            "Dashboard data load nahi ho saka."
        );
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [router, fetchProviderBalance]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleLogout = () => {
    localStorage.removeItem("admin");
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminData");
    localStorage.removeItem("token");

    router.replace("/admin/login");
  };

  const menuItems = [
    {
      name: "Dashboard",
      href: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Users",
      href: "/admin/users",
      icon: Users,
    },
    {
      name: "Recharges",
      href: "/admin/recharges",
      icon: Smartphone,
    },
    {
      name: "DMT Services",
      href: "/admin/dmt",
      icon: Landmark,
    },
    {
      name: "BBPS Services",
      href: "/admin/bbps",
      icon: Receipt,
    },
    {
      name: "Wallet",
      href: "/admin/wallet",
      icon: Wallet,
    },
    {
      name: "Transactions",
      href: "/admin/transactions",
      icon: CreditCard,
    },
    {
      name: "Notifications",
      href: "/admin/notifications",
      icon: Bell,
    },
    {
      name: "Settings",
      href: "/admin/settings",
      icon: Settings,
    },
  ];

  const cards = [
    {
      title: "Total Users",
      value: stats.totalUsers.toLocaleString("en-IN"),
      description: "Registered customers",
      icon: Users,
      color: "blue",
    },
    {
      title: "All Transactions",
      value: stats.totalTransactions.toLocaleString("en-IN"),
      description: "Total transaction count",
      icon: Activity,
      color: "purple",
    },
    {
      title: "Recharge Amount",
      value: formatMoney(stats.totalRechargeAmount),
      description: "Total recharge volume",
      icon: Smartphone,
      color: "green",
    },
    {
      title: "Wallet Balance",
      value: formatMoney(stats.totalWalletBalance),
      description: "Users wallet balance",
      icon: Wallet,
      color: "orange",
    },
    {
      title: "DMT Amount",
      value: formatMoney(stats.totalDmtAmount),
      description: "Money transfer volume",
      icon: Landmark,
      color: "cyan",
    },
    {
      title: "BBPS Amount",
      value: formatMoney(stats.totalBbpsAmount),
      description: "Bill payment volume",
      icon: Receipt,
      color: "pink",
    },
    {
      title: "Total Revenue",
      value: formatMoney(stats.totalRevenue),
      description: `Recharge profit: ${formatMoney(
        stats.totalRechargeProfit
      )}`,
      icon: BadgeDollarSign,
      color: "indigo",
    },
  ];

  const filteredHistory = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return history;

    return history.filter((item) =>
      [
        item.mobile,
        item.operator,
        item.status,
        item.transactionId,
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(query)
        )
    );
  }, [history, search]);

  const colorClasses = {
    blue: "bg-blue-50 text-blue-600",
    purple: "bg-purple-50 text-purple-600",
    green: "bg-green-50 text-green-600",
    orange: "bg-orange-50 text-orange-600",
    cyan: "bg-cyan-50 text-cyan-600",
    pink: "bg-pink-50 text-pink-600",
    indigo: "bg-indigo-50 text-indigo-600",
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-[#17243a] text-white">
      <div className="flex h-[76px] items-center justify-between border-b border-white/10 px-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Recharge<span className="text-blue-400">FX</span>
          </h1>
          <p className="mt-0.5 text-[10px] font-semibold tracking-[2px] text-slate-400">
            ADMIN CONTROL CENTER
          </p>
        </div>

        <button
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-2 text-slate-300 hover:bg-white/10 lg:hidden"
        >
          <X size={21} />
        </button>
      </div>

      <div className="border-b border-white/10 px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/20 text-blue-300">
            <ShieldCheck size={23} />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{adminName}</p>
            <p className="text-xs text-slate-400">Administrator</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[2px] text-slate-500">
          Main Menu
        </p>

        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = item.href === "/admin/dashboard";

          return (
            <button
              key={item.href}
              onClick={() => {
                setSidebarOpen(false);
                router.push(item.href);
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                active
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-900/30"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon size={19} />
              <span>{item.name}</span>

              {active && (
                <ChevronRight size={17} className="ml-auto" />
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-300 transition hover:bg-red-500/10"
        >
          <LogOut size={19} />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[270px] lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Close menu"
            onClick={() => setSidebarOpen(false)}
            className="absolute inset-0 bg-black/50"
          />

          <aside className="relative h-full w-[280px] max-w-[85vw] shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      <div className="min-h-screen lg:ml-[270px]">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white px-4 shadow-sm sm:px-6 lg:px-9">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
            >
              <Menu size={21} />
            </button>

            <div>
              <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
                Dashboard
              </h2>
              <p className="hidden text-xs text-slate-500 sm:block">
                Welcome back, {adminName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <div className="hidden items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs font-medium text-slate-500 sm:flex">
              <CalendarDays size={15} />
              {new Date().toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </div>

            <button
              onClick={() => fetchDashboard(true)}
              disabled={refreshing}
              className="flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-100 disabled:opacity-60"
            >
              <RefreshCw
                size={17}
                className={refreshing ? "animate-spin" : ""}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <div className="hidden h-9 w-9 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700 sm:flex">
              {adminName.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-9">
          {/* Page Heading */}
          <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-800">
                Overview
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Monitor your RechargeFX business performance.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              Admin Panel
            </div>
          </div>

          {error && (
            <div className="mb-6 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
              <span>{error}</span>
              <button
                onClick={() => fetchDashboard(true)}
                className="font-bold underline"
              >
                Try Again
              </button>
            </div>
          )}

          {loading ? (
            <div className="flex min-h-[350px] flex-col items-center justify-center">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
              <p className="mt-4 text-sm font-medium text-slate-500">
                Loading dashboard...
              </p>
            </div>
          ) : (
            <>
              {/* Stats Cards */}
              <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {cards.map((card) => {
                  const Icon = card.icon;

                  return (
                    <div
                      key={card.title}
                      className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm font-medium text-slate-500">
                            {card.title}
                          </p>
                          <h3 className="mt-3 break-words text-2xl font-extrabold text-slate-800">
                            {card.value}
                          </h3>
                        </div>

                        <div
                          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                            colorClasses[card.color]
                          }`}
                        >
                          <Icon size={23} />
                        </div>
                      </div>

                      <p className="mt-4 text-xs text-slate-500">
                        {card.description}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Provider Balance */}
              <div className="mb-7 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
                <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <CircleDollarSign size={23} />
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-800">
                        RechargeAnyday Provider Balance
                      </h3>
                      <p className="text-xs text-slate-500">
                        Reseller API wallet balance
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      const token = getAdminToken();
                      if (token) fetchProviderBalance(token);
                    }}
                    disabled={providerBalanceLoading}
                    className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-60"
                  >
                    <RefreshCw
                      size={14}
                      className={
                        providerBalanceLoading ? "animate-spin" : ""
                      }
                    />
                    Refresh Balance
                  </button>
                </div>

                <div className="px-5 py-6 sm:px-6">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Available Provider Balance
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <h3 className="text-3xl font-extrabold text-slate-800">
                      {providerBalanceLoading && providerBalance === null
                        ? "Loading..."
                        : providerBalance !== null
                        ? formatMoney(providerBalance)
                        : "—"}
                    </h3>

                    {providerBalance !== null && (
                      <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
                        Balance received
                      </span>
                    )}
                  </div>

                  {providerBalanceError && (
                    <p className="mt-3 text-xs font-medium text-red-600">
                      {providerBalanceError}
                    </p>
                  )}

                  {providerBalanceUpdatedAt && (
                    <p className="mt-3 text-xs text-slate-400">
                      Last updated: {formatDate(providerBalanceUpdatedAt)}
                    </p>
                  )}
                </div>
              </div>

              {/* Recent Recharges */}
              <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
                <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:px-6">
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">
                      Recent Recharges
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Latest recharge activity
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <div className="relative">
                      <Search
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search recharge..."
                        className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-blue-400 sm:w-56"
                      />
                    </div>

                    <button
                      onClick={() => router.push("/admin/recharges")}
                      className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                      View All
                      <ArrowUpRight size={16} />
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[700px] text-left">
                    <thead className="bg-slate-50">
                      <tr className="text-xs uppercase tracking-wider text-slate-500">
                        <th className="px-6 py-4 font-semibold">Mobile</th>
                        <th className="px-6 py-4 font-semibold">Operator</th>
                        <th className="px-6 py-4 font-semibold">Amount</th>
                        <th className="px-6 py-4 font-semibold">Date</th>
                        <th className="px-6 py-4 font-semibold">Status</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {filteredHistory.slice(0, 10).map((item, index) => {
                        const status = String(
                          item.status || "Pending"
                        ).toLowerCase();

                        const statusClass =
                          status === "success" ||
                          status === "successful"
                            ? "bg-green-50 text-green-700"
                            : status === "failed"
                            ? "bg-red-50 text-red-700"
                            : "bg-yellow-50 text-yellow-700";

                        return (
                          <tr
                            key={item._id || item.transactionId || index}
                            className="text-sm transition hover:bg-slate-50"
                          >
                            <td className="px-6 py-4 font-semibold text-slate-800">
                              {item.mobile || "-"}
                            </td>

                            <td className="px-6 py-4 text-slate-600">
                              {item.operator || "-"}
                            </td>

                            <td className="px-6 py-4 font-bold text-slate-800">
                              {formatMoney(item.amount)}
                            </td>

                            <td className="px-6 py-4 text-xs text-slate-500">
                              {formatDate(item.createdAt)}
                            </td>

                            <td className="px-6 py-4">
                              <span
                                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusClass}`}
                              >
                                {item.status || "Pending"}
                              </span>
                            </td>
                          </tr>
                        );
                      })}

                      {filteredHistory.length === 0 && (
                        <tr>
                          <td
                            colSpan="5"
                            className="px-6 py-12 text-center"
                          >
                            <div className="flex flex-col items-center">
                              <Smartphone
                                size={30}
                                className="text-slate-300"
                              />
                              <p className="mt-3 text-sm font-semibold text-slate-600">
                                No recharge records found
                              </p>
                              <p className="mt-1 text-xs text-slate-400">
                                Recharge activity will appear here.
                              </p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-400 sm:px-6">
                  Showing {Math.min(filteredHistory.length, 10)} of{" "}
                  {filteredHistory.length} matching records
                </div>
              </div>
            </>
          )}

          <footer className="mt-8 pb-3 text-center text-xs text-slate-400">
            RechargeFX Admin Control Center
          </footer>
        </main>
      </div>
    </div>
  );
}
