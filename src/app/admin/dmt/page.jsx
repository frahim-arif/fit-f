
"use client";

import { useEffect, useState } from "react";
import axios from "axios";

import AdminSidebar from "../../../Components/AdminSidebar";

import {
  Landmark,
  CircleCheckBig,
  CircleX,
  Clock3,
  RefreshCw,
  IndianRupee,
} from "lucide-react";

const API = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://rechargeb.onrender.com/api"
).replace(/\/$/, "");

export default function AdminDmtPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adminName, setAdminName] = useState("Admin");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const admin = JSON.parse(localStorage.getItem("admin") || "{}");
      setAdminName(admin.name || admin.username || "Admin");
    } catch {
      setAdminName("Admin");
    }

    fetchDmtTransactions();
  }, []);

  const getAdminToken = () => {
    return (
      localStorage.getItem("adminToken") ||
      localStorage.getItem("token") ||
      ""
    );
  };

  const fetchDmtTransactions = async () => {
    try {
      setLoading(true);
      setError("");

      const token = getAdminToken();

      if (!token) {
        setError("Admin login required. Please login again.");
        return;
      }

      const response = await axios.get(`${API}/admin/dmt`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const list =
        response.data?.transactions ||
        response.data?.data?.transactions ||
        [];

      setTransactions(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("DMT Fetch Error:", err);

      setError(
        err.response?.data?.message ||
          "DMT transactions load nahi ho paye."
      );
    } finally {
      setLoading(false);
    }
  };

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

  const StatCard = ({ title, value, icon: Icon, color }) => (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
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
    <div className="min-h-screen bg-slate-50 lg:flex">

      {/* COMMON ADMIN SIDEBAR */}
      <AdminSidebar />

      {/* MAIN CONTENT */}
      <main className="min-w-0 flex-1">

        {/* HEADER */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-gray-100 bg-white px-4 shadow-sm sm:px-6 lg:px-8">

          <div>
            <h2 className="text-lg font-bold text-gray-800 sm:text-xl">
              DMT Transactions
            </h2>

            <p className="hidden text-xs text-gray-500 sm:block">
              Money Transfer Management
            </p>
          </div>

          <div className="flex items-center gap-3">

            <button
              onClick={fetchDmtTransactions}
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

                <p className="text-xs text-gray-500">
                  Administrator
                </p>
              </div>
            </div>

          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="mx-auto max-w-[1600px] space-y-7 p-4 sm:p-6 lg:p-8">

          {/* PAGE TITLE */}
          <div className="flex flex-wrap items-center justify-between gap-3">

            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-blue-600">
                <Landmark size={17} />
                RechargeF Admin
              </div>

              <h1 className="mt-2 text-2xl font-bold text-gray-800 sm:text-3xl">
                DMT Transactions
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                Manage all money transfer transactions.
              </p>
            </div>

            <button
              onClick={fetchDmtTransactions}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              Refresh Data
            </button>

          </div>

          {/* ERROR */}
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* STATISTICS */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              title="Total DMT"
              value={transactions.length}
              icon={Landmark}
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
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Total DMT Amount
                </p>

                <h2 className="mt-3 text-3xl font-extrabold text-green-600 sm:text-4xl">
                  ₹ {totalAmount.toLocaleString("en-IN")}
                </h2>
              </div>

              <div className="rounded-2xl bg-green-50 p-4 text-green-600">
                <IndianRupee size={28} />
              </div>
            </div>

          </div>

          {/* TRANSACTIONS TABLE */}
          <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-5 sm:px-7">

              <div>
                <h2 className="text-lg font-bold text-gray-800">
                  All DMT Transactions
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Total {transactions.length} records
                </p>
              </div>

            </div>

            {loading ? (
              <div className="flex items-center justify-center gap-3 py-20 text-gray-500">
                <RefreshCw size={20} className="animate-spin" />
                Loading DMT Transactions...
              </div>
            ) : transactions.length === 0 ? (
              <div className="py-20 text-center">

                <Landmark
                  className="mx-auto mb-3 text-gray-300"
                  size={42}
                />

                <p className="font-semibold text-gray-600">
                  No DMT Transaction Found
                </p>

                <p className="mt-1 text-sm text-gray-400">
                  Transactions will appear here when available.
                </p>

              </div>
            ) : (
              <div className="overflow-x-auto">

                <table className="w-full min-w-[1200px]">

                  <thead className="bg-gray-50">
                    <tr>
                      {[
                        "Sender Mobile",
                        "Beneficiary",
                        "Account",
                        "IFSC",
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
                          {item.senderMobile || "-"}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {item.beneficiaryName || "-"}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {item.accountNumber || "-"}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {item.ifsc || "-"}
                        </td>

                        <td className="px-5 py-4 font-bold text-green-600">
                          ₹{Number(item.amount || 0).toLocaleString("en-IN")}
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
                            ? new Date(item.createdAt).toLocaleString("en-IN")
                            : "-"}
                        </td>

                      </tr>
                    ))}

                  </tbody>

                </table>

              </div>
            )}

          </div>

        </div>
      </main>
    </div>
  );
}
