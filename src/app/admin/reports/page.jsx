"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart3,
  Users,
  Wallet,
  Smartphone,
  Landmark,
  Receipt,
  TrendingUp,
  BadgeDollarSign,
} from "lucide-react";

const API = "https://rechargeb.onrender.com/api";

export default function AdminReportsPage() {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    try {
      setLoading(true);

      const res = await axios.get(`${API}/admin/stats`);
      setStats(res.data.stats || {});
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const cards = [
    {
      title: "Total Users",
      value: stats.totalUsers || 0,
      icon: <Users />,
      gradient: "from-blue-500 to-indigo-600",
    },
    {
      title: "Total Transactions",
      value: stats.totalTransactions || 0,
      icon: <BadgeDollarSign />,
      gradient: "from-pink-500 to-rose-600",
    },
    {
      title: "Recharge Amount",
      value: `₹${stats.totalRechargeAmount || 0}`,
      icon: <Smartphone />,
      gradient: "from-cyan-500 to-sky-600",
    },
    {
      title: "DMT Amount",
      value: `₹${stats.totalDmtAmount || 0}`,
      icon: <Landmark />,
      gradient: "from-purple-500 to-violet-600",
    },
    {
      title: "BBPS Amount",
      value: `₹${stats.totalBbpsAmount || 0}`,
      icon: <Receipt />,
      gradient: "from-orange-500 to-amber-600",
    },
    {
      title: "Wallet Balance",
      value: `₹${stats.totalWalletBalance || 0}`,
      icon: <Wallet />,
      gradient: "from-green-500 to-emerald-600",
    },
    {
      title: "Recharge Profit",
      value: `₹${Number(stats.totalRechargeProfit || 0).toFixed(2)}`,
      icon: <TrendingUp />,
      gradient: "from-teal-500 to-emerald-600",
    },
    {
      title: "Total Revenue",
      value: `₹${Number(stats.totalRevenue || 0).toFixed(2)}`,
      icon: <BarChart3 />,
      gradient: "from-slate-700 to-slate-950",
    },
  ];

  return (
    <main className="min-h-screen bg-[#f4f7fe] p-5 lg:p-8">
      <div>
        <h1 className="text-3xl font-black text-slate-900">
          Reports & Analytics
        </h1>
        <p className="mt-1 text-slate-500">
          RechargeF business summary and revenue overview
        </p>
      </div>

      {loading ? (
        <div className="mt-10 rounded-3xl bg-white p-10 text-center text-slate-500">
          Loading reports...
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => (
              <div
                key={card.title}
                className={`rounded-3xl bg-gradient-to-r ${card.gradient} p-6 text-white shadow-xl`}
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold opacity-90">
                    {card.title}
                  </p>
                  {card.icon}
                </div>

                <h2 className="mt-7 text-3xl font-black">
                  {card.value}
                </h2>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-bold text-slate-900">
              Business Overview
            </h2>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl bg-slate-50 p-5">
                <p className="text-sm text-slate-500">Total Volume</p>
                <h3 className="mt-2 text-3xl font-black text-slate-900">
                  ₹
                  {Number(stats.totalRechargeAmount || 0) +
                    Number(stats.totalDmtAmount || 0) +
                    Number(stats.totalBbpsAmount || 0)}
                </h3>
              </div>

              <div className="rounded-2xl bg-slate-50 p-5">
                <p className="text-sm text-slate-500">Current Wallet Holding</p>
                <h3 className="mt-2 text-3xl font-black text-green-600">
                  ₹{stats.totalWalletBalance || 0}
                </h3>
              </div>

              <div className="rounded-2xl bg-slate-50 p-5">
                <p className="text-sm text-slate-500">Owner Revenue</p>
                <h3 className="mt-2 text-3xl font-black text-blue-600">
                  ₹{Number(stats.totalRevenue || 0).toFixed(2)}
                </h3>
              </div>
            </div>
          </div>
        </>
      )}
    </main>
  );
}