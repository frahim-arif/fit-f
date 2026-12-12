
"use client";

import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import AdminSidebar from "../../../Components/AdminSidebar";

import {
  Receipt,
  CircleCheckBig,
  CircleX,
  Clock3,
  RefreshCw,
} from "lucide-react";

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://rechargeb.onrender.com/api";

export default function AdminBbpsPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [adminName, setAdminName] = useState("Admin");

  useEffect(() => {
    try {
      const admin = JSON.parse(localStorage.getItem("admin") || "{}");
      setAdminName(admin.name || admin.username || "Admin");
    } catch {
      setAdminName("Admin");
    }
  }, []);

  const getAdminToken = () => {
    return (
      localStorage.getItem("adminToken") ||
      localStorage.getItem("adminData")
        ? localStorage.getItem("adminToken") ||
          (() => {
            try {
              return JSON.parse(
                localStorage.getItem("adminData") || "{}"
              ).token || "";
            } catch {
              return "";
            }
          })()
        : localStorage.getItem("token") || ""
    );
  };

  const fetchBbpsTransactions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = getAdminToken();

      const response = await axios.get(`${API}/admin/bbps`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const records = Array.isArray(response.data?.transactions)
        ? response.data.transactions
        : [];

      setTransactions(records);
    } catch (err) {
      console.error("BBPS Fetch Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load BBPS transactions."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBbpsTransactions();
  }, [fetchBbpsTransactions]);

  const totalAmount = transactions.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  );

  const successCount = transactions.filter(
    (item) => item.status === "Success"
  ).length;

  const failedCount = transactions.filter(
    (item) => item.status === "Failed"
  ).length;

  const pendingCount = transactions.filter(
    (item) => item.status === "Pending"
  ).length;

  const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const StatCard = ({ title, value, icon: Icon, color }) => (
    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={22} />
        </div>
      </div>

      <h2 className="mt-5 text-3xl font-bold text-gray-800">
        {value}
      </h2>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f5f7fb] lg:flex">
      <AdminSidebar />

      <div className="min-w-0 flex-1">
        {/* HEADER */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-gray-100 bg-white px-4 shadow-sm sm:px-6 lg:px-8">
          <div>
            <h2 className="text-lg font-bold text-gray-800 sm:text-xl">
              BBPS Transactions
            </h2>
            <p className="hidden text-xs text-gray-500 sm:block">
              Bill Payment Management
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchBbpsTransactions}
              disabled={loading}
              className="rounded-xl border border-gray-200 p-2.5 text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              title="Refresh"
            >
              <RefreshCw
                size={19}
                className={loading ? "animate-spin" : ""}
              />
            </button>

            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                {adminName.charAt(0).toUpperCase()}
              </div>

              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-gray-800">
                  {adminName}
                </p>
                <p className="text-xs text-gray-500">Administrator</p>
              </div>
            </div>
          </div>
        </header>

        {/* MAIN CONTENT */}
        <main className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-9">
          <div className="mb-7">
            <h1 className="text-2xl font-bold text-gray-800 sm:text-3xl">
              BBPS Transactions
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              All bill payment transactions
            </p>
          </div>

          {/* STATISTICS */}
          <div className="mb-7 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total BBPS"
              value={transactions.length}
              icon={Receipt}
              color="bg-blue-50 text-blue-600"
            />

            <StatCard
              title="Successful"
              value={successCount}
              icon={CircleCheckBig}
              color="bg-green-50 text-green-600"
            />

            <StatCard
              title="Pending"
              value={pendingCount}
              icon={Clock3}
              color="bg-yellow-50 text-yellow-600"
            />

            <StatCard
              title="Failed"
              value={failedCount}
              icon={CircleX}
              color="bg-red-50 text-red-600"
            />
          </div>

          {/* TOTAL AMOUNT */}
          <div className="mb-7 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-gray-500">
              Total BBPS Amount
            </p>

            <h2 className="mt-3 text-3xl font-extrabold text-green-600 sm:text-4xl">
              ₹ {formatAmount(totalAmount)}
            </h2>
          </div>

          {/* TRANSACTIONS TABLE */}
          <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-5 sm:px-7">
              <div>
                <h2 className="text-lg font-bold text-gray-800">
                  All BBPS Transactions
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Total {transactions.length} records
                </p>
              </div>

              <button
                onClick={fetchBbpsTransactions}
                disabled={loading}
                className="flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-100 disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>

            {/* ERROR */}
            {error && (
              <div className="m-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <p className="font-semibold">
                  Unable to load BBPS transactions
                </p>
                <p className="mt-1">{error}</p>

                <button
                  onClick={fetchBbpsTransactions}
                  className="mt-3 font-semibold underline"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* LOADING */}
            {loading && (
              <div className="py-20 text-center text-gray-500">
                <RefreshCw
                  size={28}
                  className="mx-auto animate-spin text-blue-600"
                />
                <p className="mt-4">
                  Loading BBPS Transactions...
                </p>
              </div>
            )}

            {/* EMPTY */}
            {!loading && !error && transactions.length === 0 && (
              <div className="py-20 text-center">
                <Receipt
                  className="mx-auto mb-3 text-gray-300"
                  size={42}
                />
                <p className="font-semibold text-gray-600">
                  No BBPS Transaction Found
                </p>
                <p className="mt-1 text-sm text-gray-400">
                  Transactions will appear here when available.
                </p>
              </div>
            )}

            {/* TABLE */}
            {!loading && !error && transactions.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1200px]">
                  <thead className="bg-gray-50">
                    <tr>
                      {[
                        "Biller Type",
                        "Biller Name",
                        "Consumer No.",
                        "Customer",
                        "Amount",
                        "Transaction ID",
                        "Status",
                        "Date",
                      ].map((heading) => (
                        <th
                          key={heading}
                          className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wide text-gray-500"
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {transactions.map((item) => (
                      <tr
                        key={item._id}
                        className="transition hover:bg-gray-50"
                      >
                        <td className="px-5 py-4 font-semibold text-gray-800">
                          {item.billerType || "-"}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {item.billerName || "-"}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {item.consumerNumber || "-"}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {item.customerName || "-"}
                        </td>

                        <td className="px-5 py-4 font-bold text-green-600">
                          ₹{formatAmount(item.amount)}
                        </td>

                        <td className="px-5 py-4 text-sm font-medium text-gray-600">
                          {item.transactionId || "-"}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
                              item.status === "Success"
                                ? "bg-green-100 text-green-700"
                                : item.status === "Pending"
                                  ? "bg-yellow-100 text-yellow-700"
                                  : item.status === "Failed"
                                    ? "bg-red-100 text-red-700"
                                    : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {item.status || "Unknown"}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-500">
                          {item.createdAt
                            ? new Date(item.createdAt).toLocaleString(
                                "en-IN"
                              )
                            : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
