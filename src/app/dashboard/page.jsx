
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

import {
  Wallet,
  TrendingUp,
  Activity,
  Menu,
  LogOut,
  CreditCard,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";

import Sidebar from "../../Components/Sidebar";

const API =
  process.env.NEXT_PUBLIC_API_URL || "https://rechargeb.onrender.com/api";

const money = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function DashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [stats, setStats] = useState({
    wallet: 0,
    totalRecharge: 0,
    totalTransactions: 0,
    cashback: 0,
  });

  const fetchDashboard = useCallback(async (userId, token) => {
    try {
      setLoading(true);
      setError("");

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [walletResponse, transactionResponse] =
        await Promise.all([
          axios.get(`${API}/wallet/balance`, { headers }),
          axios.get(`${API}/transactions/all/${userId}`, {
            headers,
          }),
        ]);

      const walletBalance = Number(
        walletResponse.data.wallet || 0
      );

      const transactionData =
        transactionResponse.data;

      const transactionStats =
        transactionData.stats || {};

      setStats({
        wallet: walletBalance,
        totalRecharge: Number(
          transactionStats.totalRechargeAmount || 0
        ),
        totalTransactions: Number(
          transactionStats.totalTransactions || 0
        ),
        cashback: Number(
          transactionStats.cashback || 0
        ),
      });

      setHistory(
        Array.isArray(transactionData.transactions)
          ? transactionData.transactions
          : []
      );

      // Update locally stored user wallet for other UI components
      const storedUser = JSON.parse(
        localStorage.getItem("user") || "{}"
      );

      const updatedUser = {
        ...storedUser,
        wallet: walletBalance,
      };

      localStorage.setItem(
        "user",
        JSON.stringify(updatedUser)
      );

      setUser(updatedUser);
    } catch (err) {
      console.error("Dashboard Fetch Error:", err);

      if (err.response?.status === 401) {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        router.replace("/login");
        return;
      }

      setError(
        err.response?.data?.message ||
          "Dashboard data load nahi ho saka. Please refresh karein."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (!storedUser || !token) {
      router.replace("/login");
      return;
    }

    try {
      const parsedUser = JSON.parse(storedUser);
      const userId = parsedUser._id || parsedUser.id;

      if (!userId) {
        router.replace("/login");
        return;
      }

      setUser(parsedUser);
      fetchDashboard(userId, token);
    } catch (error) {
      console.error("User Data Error:", error);
      localStorage.removeItem("user");
      router.replace("/login");
    }
  }, [fetchDashboard, router]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    router.replace("/login");
  };

  const refreshDashboard = () => {
    const storedUser = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (!storedUser || !token) {
      router.replace("/login");
      return;
    }

    const parsedUser = JSON.parse(storedUser);
    const userId = parsedUser._id || parsedUser.id;

    if (userId) {
      fetchDashboard(userId, token);
    }
  };

  const getStatusClass = (status) => {
    const value = String(status || "").toLowerCase();

    if (["success", "successful", "completed"].includes(value)) {
      return "bg-green-500/20 text-green-400";
    }

    if (["pending", "processing"].includes(value)) {
      return "bg-yellow-500/20 text-yellow-400";
    }

    if (["failed", "failure", "rejected"].includes(value)) {
      return "bg-red-500/20 text-red-400";
    }

    return "bg-gray-500/20 text-gray-300";
  };

  return (
    <main className="min-h-screen flex bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800">

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed lg:static top-0 left-0 z-50 h-screen transition-all duration-300 ${
          sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <Sidebar />
      </div>

      {/* Main Content */}
      <section className="flex-1 min-w-0 overflow-hidden p-4 lg:p-8">

        {/* Topbar */}
        <div className="glass border border-white/10 rounded-3xl p-5 flex items-center justify-between shadow-xl">

          <div className="flex items-center gap-4">
            <button
              className="lg:hidden text-white"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={30} />
            </button>

            <div>
              <h1 className="text-2xl lg:text-4xl font-bold text-white">
                Dashboard
              </h1>

              <p className="text-gray-400 mt-1">
                Welcome back 👋
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">

            <div className="hidden md:flex items-center gap-3 bg-white/5 border border-white/10 px-5 py-3 rounded-2xl">
              <Wallet size={22} className="text-green-400" />

              <div>
                <p className="text-xs text-gray-400">Wallet</p>
                <h3 className="text-white font-bold">
                  ₹{money(stats.wallet)}
                </h3>
              </div>
            </div>

            <button
              onClick={refreshDashboard}
              disabled={loading}
              title="Refresh Dashboard"
              className="bg-white/10 hover:bg-white/20 transition p-3 rounded-2xl text-white disabled:opacity-50"
            >
              <RefreshCw
                size={21}
                className={loading ? "animate-spin" : ""}
              />
            </button>

            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 transition px-5 py-3 rounded-2xl text-white flex items-center gap-2 shadow-lg"
            >
              <LogOut size={20} />
              <span className="hidden md:block">Logout</span>
            </button>
          </div>
        </div>

        {/* Hero */}
        <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-700 rounded-[35px] p-8 lg:p-12 mt-8 shadow-2xl">

          <div className="absolute top-0 right-0 w-72 h-72 bg-white/10 rounded-full blur-3xl" />

          <div className="relative z-10">
            <h1 className="text-4xl lg:text-6xl font-extrabold text-white leading-tight">
              Hello {user?.name || "User"} 👋
            </h1>

            <p className="text-blue-100 mt-5 text-lg max-w-2xl">
              Track your recharges, manage wallet balance,
              and monitor all your transactions in realtime.
            </p>

            <button
              onClick={() => router.push("/recharge")}
              className="mt-8 bg-white text-blue-700 px-7 py-4 rounded-2xl font-bold flex items-center gap-2 hover:scale-105 transition"
            >
              Start Recharge
              <ArrowUpRight size={20} />
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mt-6 p-4 rounded-2xl border border-red-500/30 bg-red-500/10 text-red-300">
            {error}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mt-8">

          <div className="glass border border-white/10 rounded-3xl p-7 shadow-2xl">
            <div className="flex items-center justify-between">
              <p className="text-gray-300 text-lg">Wallet Balance</p>
              <Wallet className="text-green-400" />
            </div>

            <h1 className="text-4xl lg:text-5xl font-bold text-white mt-8">
              ₹{money(stats.wallet)}
            </h1>
          </div>

          <div className="glass border border-white/10 rounded-3xl p-7 shadow-2xl">
            <div className="flex items-center justify-between">
              <p className="text-gray-300 text-lg">Total Recharge</p>
              <TrendingUp className="text-cyan-400" />
            </div>

            <h1 className="text-4xl lg:text-5xl font-bold text-white mt-8">
              ₹{money(stats.totalRecharge)}
            </h1>
          </div>

          <div className="glass border border-white/10 rounded-3xl p-7 shadow-2xl">
            <div className="flex items-center justify-between">
              <p className="text-gray-300 text-lg">Transactions</p>
              <Activity className="text-pink-400" />
            </div>

            <h1 className="text-4xl lg:text-5xl font-bold text-white mt-8">
              {stats.totalTransactions}
            </h1>
          </div>

          <div className="glass border border-white/10 rounded-3xl p-7 shadow-2xl">
            <div className="flex items-center justify-between">
              <p className="text-gray-300 text-lg">Cashback</p>
              <CreditCard className="text-yellow-400" />
            </div>

            <h1 className="text-4xl lg:text-5xl font-bold text-white mt-8">
              ₹{money(stats.cashback)}
            </h1>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="glass border border-white/10 rounded-3xl p-6 lg:p-8 mt-10 shadow-2xl">

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-8">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold text-white">
                Recent Transactions
              </h2>

              <p className="text-gray-400 mt-2">
                Recharge, DMT & BBPS activity
              </p>
            </div>

            <button
              onClick={() => router.push("/transactions")}
              className="bg-blue-600 hover:bg-blue-700 transition text-white px-6 py-3 rounded-2xl font-semibold shadow-lg"
            >
              View All
            </button>
          </div>

          {loading ? (
            <div className="text-center py-20">
              <RefreshCw
                size={30}
                className="animate-spin text-blue-400 mx-auto mb-4"
              />
              <p className="text-white text-lg">
                Loading dashboard...
              </p>
            </div>
          ) : history.length === 0 ? (
            <div className="text-center py-20">
              <Activity
                size={42}
                className="text-gray-500 mx-auto mb-4"
              />
              <p className="text-gray-400 text-lg">
                No transactions found
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px]">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-5 text-gray-400 font-semibold">Type</th>
                    <th className="text-left py-5 text-gray-400 font-semibold">Details</th>
                    <th className="text-left py-5 text-gray-400 font-semibold">Mobile / Consumer</th>
                    <th className="text-left py-5 text-gray-400 font-semibold">Amount</th>
                    <th className="text-left py-5 text-gray-400 font-semibold">Transaction ID</th>
                    <th className="text-left py-5 text-gray-400 font-semibold">Status</th>
                    <th className="text-left py-5 text-gray-400 font-semibold">Date</th>
                  </tr>
                </thead>

                <tbody>
                  {history.slice(0, 10).map((item) => (
                    <tr
                      key={`${item.type}-${item._id}`}
                      className="border-b border-white/5 hover:bg-white/5 transition"
                    >
                      <td className="py-5 text-white font-medium">
                        {item.type}
                      </td>

                      <td className="text-gray-300">
                        {item.details || "-"}
                      </td>

                      <td className="text-gray-300">
                        {item.mobile || "-"}
                      </td>

                      <td className="text-green-400 font-bold">
                        ₹{money(item.amount)}
                      </td>

                      <td className="text-cyan-400 font-medium">
                        {item.transactionId || "-"}
                      </td>

                      <td>
                        <span
                          className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusClass(item.status)}`}
                        >
                          {item.status || "Pending"}
                        </span>
                      </td>

                      <td className="text-gray-400">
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
      </section>
    </main>
  );
}
