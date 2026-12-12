
"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

import {
  Landmark,
  CircleCheckBig,
  CircleX,
  Clock3,
  Menu,
  X,
  LayoutDashboard,
  Users,
  Smartphone,
  Wallet,
  ArrowLeftRight,
  Bell,
  Settings,
  LogOut,
  RefreshCw,
  IndianRupee,
} from "lucide-react";

const API =
  process.env.NEXT_PUBLIC_API_URL || "https://rechargeb.onrender.com/api";

const menuItems = [
  { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Users", href: "/admin/users", icon: Users },
  { name: "Recharges", href: "/admin/recharges", icon: Smartphone },
  { name: "DMT Services", href: "/admin/dmt", icon: Landmark },
  { name: "BBPS Services", href: "/admin/bbps", icon: IndianRupee },
  { name: "Wallet", href: "/admin/wallet", icon: Wallet },
  { name: "Transactions", href: "/admin/transactions", icon: ArrowLeftRight },
  { name: "Notifications", href: "/admin/notifications", icon: Bell },
  { name: "Settings", href: "/admin/settings", icon: Settings },
];

export default function AdminDmtPage() {
  const router = useRouter();

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [adminName, setAdminName] = useState("Admin");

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

      const response = await axios.get(`${API}/admin/dmt`, {
        headers: {
          Authorization: `Bearer ${getAdminToken()}`,
        },
      });

      setTransactions(response.data.transactions || []);
    } catch (error) {
      console.log("DMT Fetch Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("admin");
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminData");
    localStorage.removeItem("token");

    router.push("/admin/login");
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

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-[#17243a] text-white">
      <div className="border-b border-white/10 px-6 py-7">
        <h1 className="text-2xl font-extrabold tracking-wide">
          RechargeFX
        </h1>
        <p className="mt-1 text-[10px] font-semibold tracking-[3px] text-blue-300">
          ADMIN CONTROL CENTER
        </p>
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
        <p className="mb-4 px-3 text-xs font-bold uppercase tracking-widest text-slate-400">
          Main Menu
        </p>

        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = item.href === "/admin/dmt";

          return (
            <button
              key={item.href}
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
              <Icon size={19} />
              {item.name}
            </button>
          );
        })}
      </div>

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
    <div className="min-h-screen bg-[#f5f7fb]">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[270px] lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      {mobileMenu && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileMenu(false)}
          />

          <div className="absolute inset-y-0 left-0 w-[270px]">
            <div className="absolute right-3 top-4 z-10">
              <button
                onClick={() => setMobileMenu(false)}
                className="rounded-lg bg-white/10 p-2 text-white"
              >
                <X size={22} />
              </button>
            </div>
            <SidebarContent />
          </div>
        </div>
      )}

      <div className="min-h-screen lg:ml-[270px]">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-gray-100 bg-white px-4 shadow-sm sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenu(true)}
              className="rounded-lg border border-gray-200 p-2 text-gray-700 lg:hidden"
            >
              <Menu size={22} />
            </button>

            <div>
              <h2 className="text-lg font-bold text-gray-800 sm:text-xl">
                DMT Transactions
              </h2>
              <p className="hidden text-xs text-gray-500 sm:block">
                Money Transfer Management
              </p>
            </div>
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
                <p className="text-xs text-gray-500">Administrator</p>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-9">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-gray-800 sm:text-3xl">
                DMT Transactions
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                All money transfer transactions
              </p>
            </div>
          </div>

          {/* Statistics */}
          <div className="mb-7 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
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

          {/* Total Amount */}
          <div className="mb-7 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-gray-500">
              Total DMT Amount
            </p>
            <h2 className="mt-3 text-3xl font-extrabold text-green-600 sm:text-4xl">
              ₹ {totalAmount.toLocaleString("en-IN")}
            </h2>
          </div>

          {/* Transactions Table */}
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

              <button
                onClick={fetchDmtTransactions}
                disabled={loading}
                className="flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-100"
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>

            {loading && (
              <div className="py-20 text-center text-gray-500">
                Loading DMT Transactions...
              </div>
            )}

            {!loading && transactions.length === 0 && (
              <div className="py-20 text-center">
                <Landmark className="mx-auto mb-3 text-gray-300" size={42} />
                <p className="font-semibold text-gray-600">
                  No DMT Transaction Found
                </p>
                <p className="mt-1 text-sm text-gray-400">
                  Transactions will appear here when available.
                </p>
              </div>
            )}

            {!loading && transactions.length > 0 && (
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
                                : "bg-red-100 text-red-700"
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
        </main>
      </div>
    </div>
  );
}
