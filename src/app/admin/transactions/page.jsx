
"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import api from "@/lib/api";
import AdminSidebar from "../../../Components/AdminSidebar";

import {
  Smartphone,
  RefreshCw,
  Search,
  ArrowLeftRight,
  Wallet,
  ArrowDownCircle,
  ArrowUpCircle,
  CalendarDays,
  Filter,
  ReceiptText,
  BadgeDollarSign,
} from "lucide-react";

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [search, setSearch] = useState("");
  const [serviceFilter, setServiceFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [adminName, setAdminName] = useState("Admin");

  const pageSize = 10;

  useEffect(() => {
    try {
      const admin = JSON.parse(localStorage.getItem("admin") || "{}");
      setAdminName(admin.name || admin.username || "Admin");
    } catch {
      setAdminName("Admin");
    }
  }, []);

  const fetchTransactions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const res = await api.get("/admin/wallet");

      const records = Array.isArray(res.data?.history)
        ? res.data.history
        : [];

      setTransactions(records);
    } catch (err) {
      console.error("Transactions error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load wallet transactions."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const formatDate = (date) => {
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
  };

  const filteredTransactions = useMemo(() => {
    return transactions.filter((item) => {
      const q = search.toLowerCase().trim();

      const matchesSearch =
        !q ||
        String(item.userId?.name || "").toLowerCase().includes(q) ||
        String(item.userId?.email || "").toLowerCase().includes(q) ||
        String(item.userId?.mobile || "").toLowerCase().includes(q) ||
        String(item.service || "").toLowerCase().includes(q) ||
        String(item.type || "").toLowerCase().includes(q) ||
        String(item.remark || "").toLowerCase().includes(q) ||
        String(item._id || "").toLowerCase().includes(q) ||
        String(item.referenceId || "").toLowerCase().includes(q);

      const matchesService =
        serviceFilter === "All" || item.service === serviceFilter;

      const matchesType =
        typeFilter === "All" || item.type === typeFilter;

      return matchesSearch && matchesService && matchesType;
    });
  }, [transactions, search, serviceFilter, typeFilter]);

  const stats = useMemo(() => {
    const credits = filteredTransactions.filter((item) =>
      ["Credit", "Refund", "Commission"].includes(item.type)
    );

    const debits = filteredTransactions.filter(
      (item) => item.type === "Debit"
    );

    return {
      total: filteredTransactions.length,
      credit: credits.reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0
      ),
      debit: debits.reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0
      ),
    };
  }, [filteredTransactions]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTransactions.length / pageSize)
  );

  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, serviceFilter, typeFilter]);

  const typeStyle = (type) => {
    if (["Credit", "Refund", "Commission"].includes(type)) {
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";
    }

    if (type === "Debit") {
      return "bg-red-50 text-red-700 ring-red-200";
    }

    return "bg-slate-100 text-slate-600 ring-slate-200";
  };

  const statCards = [
    {
      title: "Total Transactions",
      value: stats.total.toLocaleString("en-IN"),
      icon: ArrowLeftRight,
      iconColor: "text-blue-600",
      iconBg: "bg-blue-50",
    },
    {
      title: "Total Credit",
      value: `₹${formatAmount(stats.credit)}`,
      icon: ArrowDownCircle,
      iconColor: "text-emerald-600",
      iconBg: "bg-emerald-50",
    },
    {
      title: "Total Debit",
      value: `₹${formatAmount(stats.debit)}`,
      icon: ArrowUpCircle,
      iconColor: "text-red-600",
      iconBg: "bg-red-50",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f5f7fb] lg:flex">
      <AdminSidebar />

      <div className="min-w-0 flex-1">
        {/* HEADER */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 shadow-sm backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div>
              <p className="text-sm font-bold text-slate-800">
                Admin Control Panel
              </p>
              <p className="text-xs text-slate-400">
                Financial Management
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {adminName}
              </p>
              <p className="text-xs text-slate-400">Administrator</p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
              {adminName.charAt(0).toUpperCase()}
            </div>

            <button
              onClick={fetchTransactions}
              disabled={loading}
              title="Refresh transactions"
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={18}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-9">
          {/* PAGE TITLE */}
          <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-medium text-blue-600">
                <ReceiptText size={17} />
                Financial Management
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                All Transactions
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Monitor customer wallet transaction history.
              </p>
            </div>

            <button
              onClick={fetchTransactions}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              Refresh Data
            </button>
          </div>

          {/* SUMMARY CARDS */}
          <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {statCards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-500">
                      {card.title}
                    </p>

                    <div
                      className={`rounded-xl p-3 ${card.iconBg} ${card.iconColor}`}
                    >
                      <Icon size={21} />
                    </div>
                  </div>

                  <h2 className="mt-5 break-words text-2xl font-bold text-slate-900 sm:text-3xl">
                    {card.value}
                  </h2>

                  <p className="mt-1 text-xs text-slate-400">
                    Based on current filters
                  </p>
                </div>
              );
            })}
          </div>

          {/* TRANSACTION TABLE */}
          <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5 sm:p-6">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                      <Wallet size={23} />
                    </div>

                    <h2 className="text-lg font-bold text-slate-900">
                      Wallet Transaction History
                    </h2>
                  </div>

                  <p className="mt-2 text-sm text-slate-500">
                    {filteredTransactions.length} records found
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <div className="relative">
                    <Search
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search name, mobile, ID..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:bg-white sm:w-64"
                    />
                  </div>

                  <div className="relative">
                    <Filter
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <select
                      value={serviceFilter}
                      onChange={(e) => setServiceFilter(e.target.value)}
                      className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-9 pr-8 text-sm outline-none focus:border-blue-500 sm:w-40"
                    >
                      <option value="All">All Services</option>
                      <option value="Wallet">Wallet</option>
                      <option value="Recharge">Recharge</option>
                      <option value="BBPS">BBPS</option>
                      <option value="DMT">DMT</option>
                      <option value="Commission">Commission</option>
                    </select>
                  </div>

                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500"
                  >
                    <option value="All">All Types</option>
                    <option value="Credit">Credit</option>
                    <option value="Debit">Debit</option>
                    <option value="Refund">Refund</option>
                    <option value="Commission">Commission</option>
                  </select>
                </div>
              </div>
            </div>

            {/* ERROR */}
            {error && (
              <div className="m-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <p className="font-semibold">
                  Unable to load transactions
                </p>
                <p className="mt-1">{error}</p>

                <button
                  onClick={fetchTransactions}
                  className="mt-3 font-semibold underline"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* LOADING / EMPTY / TABLE */}
            {loading ? (
              <div className="flex flex-col items-center justify-center py-24">
                <RefreshCw
                  size={30}
                  className="animate-spin text-blue-600"
                />
                <p className="mt-4 text-sm text-slate-500">
                  Loading transactions...
                </p>
              </div>
            ) : !error && paginatedTransactions.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-5 py-24 text-center">
                <div className="rounded-2xl bg-slate-100 p-5 text-slate-400">
                  <BadgeDollarSign size={34} />
                </div>

                <h3 className="mt-4 font-bold text-slate-800">
                  No transactions found
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Try changing your search or filters.
                </p>
              </div>
            ) : !error ? (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1050px] text-left">
                    <thead className="bg-slate-50">
                      <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <th className="px-5 py-4">Customer</th>
                        <th className="px-5 py-4">Transaction ID</th>
                        <th className="px-5 py-4">Type</th>
                        <th className="px-5 py-4">Service</th>
                        <th className="px-5 py-4">Amount</th>
                        <th className="px-5 py-4">Balance After</th>
                        <th className="px-5 py-4">Remark</th>
                        <th className="px-5 py-4">Date</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {paginatedTransactions.map((item) => (
                        <tr
                          key={item._id}
                          className="transition hover:bg-slate-50/80"
                        >
                          <td className="px-5 py-4">
                            <p className="font-semibold text-slate-800">
                              {item.userId?.name || "User"}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              {item.userId?.mobile ||
                                item.userId?.email ||
                                "—"}
                            </p>
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className="block max-w-[145px] truncate font-mono text-xs text-slate-500"
                              title={item._id}
                            >
                              {item._id || "—"}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${typeStyle(item.type)}`}
                            >
                              {item.type || "Unknown"}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-sm font-medium text-slate-700">
                            {item.service || "—"}
                          </td>

                          <td className="px-5 py-4 font-bold text-slate-900">
                            ₹{formatAmount(item.amount)}
                          </td>

                          <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                            ₹{formatAmount(item.balanceAfter)}
                          </td>

                          <td className="max-w-[190px] px-5 py-4 text-sm text-slate-500">
                            <span
                              className="block truncate"
                              title={item.remark}
                            >
                              {item.remark || "—"}
                            </span>
                          </td>

                          <td className="whitespace-nowrap px-5 py-4">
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

                {/* PAGINATION */}
                <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-slate-500">
                    Showing{" "}
                    <span className="font-semibold text-slate-800">
                      {(currentPage - 1) * pageSize + 1}
                    </span>{" "}
                    to{" "}
                    <span className="font-semibold text-slate-800">
                      {Math.min(
                        currentPage * pageSize,
                        filteredTransactions.length
                      )}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-slate-800">
                      {filteredTransactions.length}
                    </span>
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

          <p className="mt-4 text-xs text-slate-400">
            This page currently displays wallet ledger records provided by the backend.
          </p>
        </main>
      </div>
    </div>
  );
}
