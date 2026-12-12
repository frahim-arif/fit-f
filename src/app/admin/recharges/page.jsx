
"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

import {
  LayoutDashboard, Users, Smartphone, Send, Receipt, Wallet,
  ArrowLeftRight, Bell, Settings, Menu, X, RefreshCw, Search,
  ShieldCheck, LogOut, ChevronRight, CircleCheckBig, CircleX,
  Clock3, IndianRupee, CalendarDays, Filter, ReceiptText
} from "lucide-react";

const API =
  process.env.NEXT_PUBLIC_API_URL || "https://rechargeb.onrender.com/api";

const navigation = [
  { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Users", href: "/admin/users", icon: Users },
  { name: "Recharges", href: "/admin/recharges", icon: Smartphone },
  { name: "DMT Services", href: "/admin/dmt", icon: Send },
  { name: "BBPS Services", href: "/admin/bbps", icon: Receipt },
  { name: "Wallet", href: "/admin/wallet", icon: Wallet },
  { name: "Transactions", href: "/admin/transactions", icon: ArrowLeftRight },
  { name: "Notifications", href: "/admin/notifications", icon: Bell },
  { name: "Settings", href: "/admin/settings", icon: Settings },
];

function getAdminToken() {
  if (typeof window === "undefined") return "";

  const directToken = localStorage.getItem("adminToken");
  if (directToken) return directToken;

  const token = localStorage.getItem("token");
  if (token) return token;

  try {
    const admin = JSON.parse(localStorage.getItem("admin") || "{}");
    return admin.token || "";
  } catch {
    return "";
  }
}

function formatMoney(amount) {
  return Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatDate(date) {
  if (!date) return "—";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatus(status) {
  return String(status || "Pending").toLowerCase();
}

export default function AdminRechargePage() {
  const router = useRouter();

  const [recharges, setRecharges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const [mobileMenu, setMobileMenu] = useState(false);
  const [adminName, setAdminName] = useState("Administrator");

  const pageSize = 10;

  useEffect(() => {
    try {
      const admin = JSON.parse(localStorage.getItem("admin") || "{}");
      if (admin.name) setAdminName(admin.name);
    } catch {}
  }, []);

  const logout = () => {
    localStorage.removeItem("admin");
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminData");
    localStorage.removeItem("token");
    router.replace("/admin/login");
  };

  const fetchRecharges = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = getAdminToken();

      if (!token) {
        setError("Admin session not found. Please login again.");
        setRecharges([]);
        return;
      }

      const response = await axios.get(`${API}/recharge/all`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = response.data;

      const records = Array.isArray(data)
        ? data
        : data?.recharges || data?.data || [];

      setRecharges(Array.isArray(records) ? records : []);
    } catch (err) {
      console.error("Recharge Fetch Error:", err);

      setError(
        err.response?.data?.message ||
        "Recharge records load nahi ho sake. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecharges();
  }, [fetchRecharges]);

  const stats = useMemo(() => {
    const successful = recharges.filter(
      (item) => getStatus(item.status) === "success"
    ).length;

    const failed = recharges.filter(
      (item) => getStatus(item.status) === "failed"
    ).length;

    const pending = recharges.filter(
      (item) => !["success", "failed"].includes(getStatus(item.status))
    ).length;

    const amount = recharges.reduce(
      (sum, item) => sum + (Number(item.amount) || 0),
      0
    );

    return {
      total: recharges.length,
      successful,
      failed,
      pending,
      amount,
    };
  }, [recharges]);

  const filteredRecharges = useMemo(() => {
    return recharges.filter((item) => {
      const term = search.toLowerCase().trim();

      const matchesSearch =
        !term ||
        String(item.mobile || "").toLowerCase().includes(term) ||
        String(item.operator || "").toLowerCase().includes(term) ||
        String(item.transactionId || "").toLowerCase().includes(term) ||
        String(item._id || "").toLowerCase().includes(term);

      const status = getStatus(item.status);

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Pending"
          ? !["success", "failed"].includes(status)
          : status === statusFilter.toLowerCase());

      return matchesSearch && matchesStatus;
    });
  }, [recharges, search, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRecharges.length / pageSize)
  );

  const paginatedRecharges = filteredRecharges.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  const statusStyle = (status) => {
    const value = getStatus(status);

    if (value === "success") {
      return "bg-emerald-50 text-emerald-700";
    }

    if (value === "failed") {
      return "bg-red-50 text-red-700";
    }

    return "bg-amber-50 text-amber-700";
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-[#17243a] text-white">
      <div className="border-b border-white/10 px-6 py-6">
        <h1 className="text-2xl font-extrabold tracking-tight">
          Recharge<span className="text-blue-400">FX</span>
        </h1>
        <p className="mt-1 text-[10px] font-semibold tracking-[3px] text-slate-400">
          ADMIN CONTROL CENTER
        </p>
      </div>

      <div className="px-4 pt-7">
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[2px] text-slate-500">
          Main Menu
        </p>

        <nav className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = item.name === "Recharges";

            return (
              <button
                key={item.name}
                onClick={() => {
                  setMobileMenu(false);
                  router.push(item.href);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                  active
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-900/30"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={18} />
                <span>{item.name}</span>
                {active && (
                  <ChevronRight size={16} className="ml-auto" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto border-t border-white/10 p-4">
        <div className="mb-4 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500 font-bold">
            {adminName.charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{adminName}</p>
            <p className="text-xs text-slate-400">Administrator</p>
          </div>

          <ShieldCheck size={17} className="ml-auto text-blue-400" />
        </div>

        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-300 transition hover:bg-red-500/10 hover:text-red-200"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </div>
  );

  const statCards = [
    {
      title: "Total Recharges",
      value: stats.total,
      icon: Smartphone,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Successful",
      value: stats.successful,
      icon: CircleCheckBig,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      title: "Pending",
      value: stats.pending,
      icon: Clock3,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      title: "Failed",
      value: stats.failed,
      icon: CircleX,
      color: "text-red-600",
      bg: "bg-red-50",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[270px] lg:block">
        <SidebarContent />
      </aside>

      {mobileMenu && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Close menu"
            onClick={() => setMobileMenu(false)}
            className="absolute inset-0 bg-black/50"
          />
          <div className="absolute inset-y-0 left-0 w-[270px]">
            <div className="absolute right-3 top-4 z-10">
              <button
                onClick={() => setMobileMenu(false)}
                className="rounded-lg bg-white/10 p-2 text-white"
              >
                <X size={20} />
              </button>
            </div>
            <SidebarContent />
          </div>
        </div>
      )}

      <div className="min-h-screen lg:ml-[270px]">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-100 bg-white px-4 shadow-sm sm:px-6 lg:px-9">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenu(true)}
              className="rounded-xl border border-slate-200 p-2 text-slate-600 lg:hidden"
            >
              <Menu size={21} />
            </button>

            <div>
              <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
                Recharge Management
              </h2>
              <p className="hidden text-xs text-slate-500 sm:block">
                Monitor all customer recharge transactions
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchRecharges}
              disabled={loading}
              title="Refresh Recharges"
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={18}
                className={loading ? "animate-spin" : ""}
              />
            </button>

            <div className="hidden items-center gap-3 border-l border-slate-200 pl-4 sm:flex">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                {adminName.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {adminName}
                </p>
                <p className="text-xs text-slate-500">Administrator</p>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-9">
          <div className="mb-7">
            <p className="text-sm font-medium text-blue-600">
              Admin / Recharges
            </p>
            <h1 className="mt-2 text-2xl font-bold text-slate-800 sm:text-3xl">
              Recharge History
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              View and monitor all customer recharge transactions.
            </p>
          </div>

          <div className="mb-7 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {statCards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-500">
                        {card.title}
                      </p>
                      <h2 className="mt-3 text-2xl font-bold text-slate-800">
                        {card.value.toLocaleString("en-IN")}
                      </h2>
                    </div>

                    <div className={`rounded-2xl p-4 ${card.bg} ${card.color}`}>
                      <Icon size={25} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mb-7 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-700 p-6 text-white shadow-lg">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-medium text-blue-100">
                  Total Recharge Amount
                </p>
                <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
                  ₹{formatMoney(stats.amount)}
                </h2>
                <p className="mt-2 text-sm text-blue-100">
                  Combined value of recorded recharge transactions
                </p>
              </div>

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
                <IndianRupee size={30} />
              </div>
            </div>
          </div>

          <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-5 sm:px-7">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h2 className="font-bold text-slate-800">
                    All Recharge Records
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Showing {filteredRecharges.length} of {recharges.length} records
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative">
                    <Search
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search mobile, operator, ID..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-400 focus:bg-white sm:w-72"
                    />
                  </div>

                  <div className="relative">
                    <Filter
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-8 text-sm font-medium outline-none focus:border-blue-400 sm:w-40"
                    >
                      <option value="All">All Status</option>
                      <option value="Success">Success</option>
                      <option value="Pending">Pending</option>
                      <option value="Failed">Failed</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {error && (
              <div className="m-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <p className="font-semibold">Unable to load recharges</p>
                <p className="mt-1">{error}</p>
                <button
                  onClick={fetchRecharges}
                  className="mt-3 font-semibold underline"
                >
                  Try Again
                </button>
              </div>
            )}

            {loading ? (
              <div className="py-16 text-center">
                <RefreshCw
                  size={30}
                  className="mx-auto animate-spin text-blue-500"
                />
                <p className="mt-4 text-sm text-slate-500">
                  Loading recharge transactions...
                </p>
              </div>
            ) : !error && paginatedRecharges.length === 0 ? (
              <div className="py-16 text-center">
                <ReceiptText
                  size={42}
                  className="mx-auto text-slate-300"
                />
                <h3 className="mt-4 font-semibold text-slate-700">
                  No transactions found
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  Try changing your search or status filter.
                </p>
              </div>
            ) : !error ? (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1050px] text-left">
                    <thead className="bg-slate-50">
                      <tr>
                        {[
                          "Customer",
                          "Operator",
                          "Amount",
                          "Transaction ID",
                          "Status",
                          "Date & Time",
                        ].map((heading) => (
                          <th
                            key={heading}
                            className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-slate-500"
                          >
                            {heading}
                          </th>
                        ))}
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {paginatedRecharges.map((item) => (
                        <tr key={item._id} className="transition hover:bg-slate-50/70">
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                                <Smartphone size={19} />
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-slate-800">
                                  {item.mobile || "—"}
                                </p>
                                <p className="mt-1 text-xs text-slate-400">
                                  Recharge customer
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-4 text-sm text-slate-700">
                            {item.operator || "—"}
                          </td>

                          <td className="px-5 py-4 text-sm font-bold text-slate-800">
                            ₹{formatMoney(item.amount)}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className="block max-w-[180px] truncate font-mono text-xs text-slate-500"
                              title={item.transactionId || item._id}
                            >
                              {item.transactionId || item._id || "—"}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle(item.status)}`}>
                              <span className="h-1.5 w-1.5 rounded-full bg-current" />
                              {item.status || "Pending"}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2 text-sm text-slate-500">
                              <CalendarDays size={15} />
                              {formatDate(item.createdAt)}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-slate-500">
                    Showing{" "}
                    <span className="font-semibold text-slate-800">
                      {(currentPage - 1) * pageSize + 1}
                    </span>
                    {" "}to{" "}
                    <span className="font-semibold text-slate-800">
                      {Math.min(currentPage * pageSize, filteredRecharges.length)}
                    </span>
                    {" "}of{" "}
                    <span className="font-semibold text-slate-800">
                      {filteredRecharges.length}
                    </span>
                    {" "}transactions
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage((p) => p - 1)}
                      className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Previous
                    </button>

                    <span className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
                      {currentPage} / {totalPages}
                    </span>

                    <button
                      disabled={currentPage >= totalPages}
                      onClick={() => setCurrentPage((p) => p + 1)}
                      className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </>
            ) : null}
          </section>

          <p className="mt-6 text-center text-xs text-slate-400">
            RechargeFX Admin Panel
          </p>
        </main>
      </div>
    </div>
  );
}
