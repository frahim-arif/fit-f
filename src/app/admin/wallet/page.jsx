
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import AdminSidebar from "../../../Components/AdminSidebar";

import {
  RefreshCw,
  Search,
  PlusCircle,
  ArrowUpRight,
  ArrowDownRight,
  AlertCircle,
  IndianRupee,
  Users,
  Wallet as WalletIcon,
  ShieldCheck,
} from "lucide-react";

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://rechargeb.onrender.com/api";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const getAuthConfig = () => {
  if (typeof window === "undefined") return {};

  let token =
    localStorage.getItem("adminToken") ||
    localStorage.getItem("token");

  if (!token) {
    try {
      const admin = JSON.parse(
        localStorage.getItem("adminData") || "{}"
      );
      token = admin.token || "";
    } catch {
      token = "";
    }
  }

  return {
    headers: token
      ? { Authorization: `Bearer ${token}` }
      : {},
  };
};

const getErrorMessage = (error) => {
  if (error.response?.status === 401) {
    return "Session expire ho gaya hai. Dobara login karein.";
  }

  if (error.response?.status === 403) {
    return "Aapko admin wallet access ki permission nahi hai.";
  }

  if (!error.response) {
    return "Backend se connection nahi ho raha. API URL aur server check karein.";
  }

  return (
    error.response?.data?.message ||
    error.response?.data?.error ||
    error.message ||
    "Kuch galat ho gaya."
  );
};

export default function AdminWalletPage() {
  const router = useRouter();

  const [users, setUsers] = useState([]);
  const [history, setHistory] = useState([]);

  const [userId, setUserId] = useState("");
  const [amount, setAmount] = useState("");
  const [remark, setRemark] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [notice, setNotice] = useState("");
  const [adminName, setAdminName] = useState("Admin");

  useEffect(() => {
    try {
      const admin = JSON.parse(
        localStorage.getItem("admin") || "{}"
      );

      setAdminName(admin.name || admin.username || "Admin");
    } catch {
      setAdminName("Admin");
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    const response = await axios.get(
      `${API}/admin/users`,
      getAuthConfig()
    );

    setUsers(
      Array.isArray(response.data.users)
        ? response.data.users
        : []
    );
  }, []);

  const fetchHistory = useCallback(async () => {
    const response = await axios.get(
      `${API}/wallet/admin/all`,
      getAuthConfig()
    );

    setHistory(
      Array.isArray(response.data.transactions)
        ? response.data.transactions
        : []
    );
  }, []);

  const loadData = useCallback(
    async (showLoader = true) => {
      if (showLoader) setLoading(true);

      setErrorMessage("");

      try {
        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("adminToken") ||
              localStorage.getItem("token")
            : null;

        if (!token) {
          setErrorMessage(
            "Login token nahi mila. Pehle admin account se login karein."
          );
          return;
        }

        const results = await Promise.allSettled([
          fetchUsers(),
          fetchHistory(),
        ]);

        const failed = results.find(
          (result) => result.status === "rejected"
        );

        if (failed) {
          setErrorMessage(getErrorMessage(failed.reason));
        }
      } catch (error) {
        setErrorMessage(getErrorMessage(error));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [fetchUsers, fetchHistory]
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  const refreshData = async () => {
    setRefreshing(true);
    await loadData(false);
  };

  const addMoney = async (event) => {
    event.preventDefault();

    setNotice("");
    setErrorMessage("");

    const numericAmount = Number(amount);

    if (!userId) {
      setErrorMessage("Pehle user select karein.");
      return;
    }

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setErrorMessage("Valid amount enter karein.");
      return;
    }

    if (
      !Number.isFinite(numericAmount * 100) ||
      Math.round(numericAmount * 100) !== numericAmount * 100
    ) {
      setErrorMessage(
        "Amount maximum 2 decimal places ka ho sakta hai."
      );
      return;
    }

    if (
      !window.confirm(
        `${money(numericAmount)} selected user ke wallet mein add karein?`
      )
    ) {
      return;
    }

    try {
      setAdding(true);

      const response = await axios.post(
        `${API}/wallet/admin/add`,
        {
          userId,
          amount: numericAmount,
          remark: remark.trim() || "Admin added wallet money",
        },
        getAuthConfig()
      );

      if (response.data?.success === false) {
        throw new Error(
          response.data.message || "Wallet credit failed."
        );
      }

      setNotice(
        response.data?.message ||
          "Wallet credit request successful. Balance verify karein."
      );

      setAmount("");
      setRemark("");

      await loadData(false);
    } catch (error) {
      setErrorMessage(
        error.response
          ? getErrorMessage(error)
          : error.message || "Wallet update failed."
      );
    } finally {
      setAdding(false);
    }
  };

  const totalWallet = users.reduce(
    (sum, user) => sum + (Number(user.wallet) || 0),
    0
  );

  const filteredHistory = history.filter((item) => {
    const query = search.trim().toLowerCase();

    if (!query) return true;

    const userName =
      typeof item.userId === "object"
        ? item.userId?.name || ""
        : "";

    const userEmail =
      typeof item.userId === "object"
        ? item.userId?.email || ""
        : "";

    const userMobile =
      typeof item.userId === "object"
        ? item.userId?.mobile || ""
        : "";

    return [
      userName,
      userEmail,
      userMobile,
      item.service,
      item.type,
      item.transactionType,
      item.remark,
      item.referenceId,
      item._id,
    ].some((value) =>
      String(value || "").toLowerCase().includes(query)
    );
  });

  const selectedUser = users.find(
    (user) => user._id === userId
  );

  return (
    <div className="min-h-screen bg-[#f5f7fb] lg:flex">
      <AdminSidebar />

      <div className="min-w-0 flex-1">
        {/* HEADER */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 shadow-sm backdrop-blur sm:px-6 lg:px-8">
          <div>
            <p className="text-sm font-bold text-slate-800">
              Admin Control Panel
            </p>
            <p className="text-xs text-slate-400">
              Wallet Management
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {adminName}
              </p>
              <p className="text-xs text-slate-400">
                Administrator
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
              {adminName.charAt(0).toUpperCase()}
            </div>

            <button
              onClick={refreshData}
              disabled={refreshing || loading}
              title="Refresh wallet"
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={18}
                className={
                  refreshing || loading ? "animate-spin" : ""
                }
              />
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-9">
          {/* PAGE TITLE */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-medium text-blue-600">
                <WalletIcon size={17} />
                Financial Management
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Wallet Management
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Manage user balances and transaction history.
              </p>
            </div>

            <button
              onClick={refreshData}
              disabled={refreshing || loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh Data
            </button>
          </div>

          {/* ERROR */}
          {errorMessage && (
            <div
              role="alert"
              className="mt-6 flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center"
            >
              <AlertCircle size={21} className="shrink-0" />
              <div className="flex-1">{errorMessage}</div>

              {errorMessage.toLowerCase().includes("login") ||
              errorMessage.toLowerCase().includes("session") ? (
                <button
                  onClick={() => router.push("/admin/login")}
                  className="shrink-0 rounded-lg bg-red-100 px-4 py-2 text-center font-bold hover:bg-red-200"
                >
                  Go to Login
                </button>
              ) : null}
            </div>
          )}

          {/* SUCCESS */}
          {notice && (
            <div
              role="status"
              className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
            >
              {notice}
            </div>
          )}

          {/* SUMMARY CARDS */}
          <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  Total Users
                </p>
                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <Users size={22} />
                </div>
              </div>

              <h2 className="mt-6 text-3xl font-black text-slate-900 sm:text-4xl">
                {loading ? "—" : users.length}
              </h2>

              <p className="mt-2 text-xs text-slate-400">
                Registered accounts
              </p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  Total Wallet Balance
                </p>
                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                  <IndianRupee size={22} />
                </div>
              </div>

              <h2 className="mt-6 break-words text-3xl font-black text-slate-900 sm:text-4xl">
                {loading ? "—" : money(totalWallet)}
              </h2>

              <p className="mt-2 text-xs text-slate-400">
                Combined balance of loaded users
              </p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:col-span-2 sm:p-7 xl:col-span-1">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  Wallet Entries
                </p>
                <div className="rounded-xl bg-fuchsia-50 p-3 text-fuchsia-600">
                  <ShieldCheck size={22} />
                </div>
              </div>

              <h2 className="mt-6 text-3xl font-black text-slate-900 sm:text-4xl">
                {loading ? "—" : history.length}
              </h2>

              <p className="mt-2 text-xs text-slate-400">
                Loaded transaction records
              </p>
            </div>
          </div>

          {/* ADD MONEY + WALLET LEDGER */}
          <div className="mt-7 grid items-start gap-6 xl:grid-cols-3">
            {/* ADD MONEY FORM */}
            <form
              onSubmit={addMoney}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <PlusCircle size={23} />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Add Wallet Money
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Credit a selected user
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="wallet-user"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Select User
                  </label>

                  <select
                    id="wallet-user"
                    required
                    value={userId}
                    onChange={(event) =>
                      setUserId(event.target.value)
                    }
                    disabled={loading || adding}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:bg-white disabled:opacity-60"
                  >
                    <option value="">Choose a user</option>

                    {users.map((user) => (
                      <option key={user._id} value={user._id}>
                        {user.name || "Unnamed"} —{" "}
                        {user.mobile || user.email || "No contact"} —{" "}
                        {money(user.wallet)}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedUser && (
                  <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                    <p className="text-sm font-semibold text-slate-800">
                      {selectedUser.name}
                    </p>

                    <p className="mt-1 break-all text-xs text-slate-500">
                      {selectedUser.mobile || selectedUser.email || "—"}
                    </p>

                    <p className="mt-3 text-sm text-slate-600">
                      Current balance:{" "}
                      <span className="font-bold text-emerald-600">
                        {money(selectedUser.wallet)}
                      </span>
                    </p>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="wallet-amount"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Amount (₹)
                  </label>

                  <input
                    id="wallet-amount"
                    type="number"
                    required
                    min="0.01"
                    step="0.01"
                    inputMode="decimal"
                    placeholder="Enter amount"
                    value={amount}
                    onChange={(event) =>
                      setAmount(event.target.value)
                    }
                    disabled={adding}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:bg-white disabled:opacity-60"
                  />
                </div>

                <div>
                  <label
                    htmlFor="wallet-remark"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Remark
                  </label>

                  <input
                    id="wallet-remark"
                    type="text"
                    maxLength={200}
                    placeholder="Reason for adding money"
                    value={remark}
                    onChange={(event) =>
                      setRemark(event.target.value)
                    }
                    disabled={adding}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:bg-white disabled:opacity-60"
                  />
                </div>

                <button
                  type="submit"
                  disabled={adding || loading || !users.length}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <PlusCircle size={19} />
                  {adding ? "Processing..." : "Add Money"}
                </button>

                <p className="text-xs leading-5 text-slate-400">
                  Confirm the selected user and amount before submitting.
                </p>
              </div>
            </form>

            {/* WALLET LEDGER */}
            <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm xl:col-span-2">
              <div className="border-b border-slate-100 p-5 sm:p-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                      Wallet Ledger
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Credits, debits and wallet activity
                    </p>
                  </div>

                  <div className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 lg:max-w-xs">
                    <Search
                      size={18}
                      className="shrink-0 text-slate-400"
                    />

                    <input
                      type="search"
                      value={search}
                      onChange={(event) =>
                        setSearch(event.target.value)
                      }
                      placeholder="Search user or transaction..."
                      className="min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
                    />
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] text-left">
                  <thead className="bg-slate-50">
                    <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <th className="px-4 py-4">User</th>
                      <th className="px-4 py-4">Type</th>
                      <th className="px-4 py-4">Service</th>
                      <th className="px-4 py-4">Amount</th>
                      <th className="px-4 py-4">Before</th>
                      <th className="px-4 py-4">After</th>
                      <th className="px-4 py-4">Remark</th>
                      <th className="px-4 py-4">Date</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredHistory.map((item) => {
                      const type =
                        item.type || item.transactionType || "—";

                      const isCredit = [
                        "credit",
                        "refund",
                        "commission",
                      ].includes(String(type).toLowerCase());

                      const user =
                        item.userId &&
                        typeof item.userId === "object"
                          ? item.userId
                          : null;

                      const before =
                        item.balanceBefore ?? item.openingBalance;

                      const after =
                        item.balanceAfter ?? item.closingBalance;

                      return (
                        <tr
                          key={item._id}
                          className="transition hover:bg-slate-50"
                        >
                          <td className="px-4 py-4">
                            <p className="font-semibold text-slate-800">
                              {user?.name || "User"}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                              {user?.mobile || user?.email || "—"}
                            </p>
                          </td>

                          <td className="px-4 py-4">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                                isCredit
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-rose-50 text-rose-700"
                              }`}
                            >
                              {isCredit ? (
                                <ArrowDownRight size={14} />
                              ) : (
                                <ArrowUpRight size={14} />
                              )}
                              {type}
                            </span>
                          </td>

                          <td className="px-4 py-4 text-sm text-slate-600">
                            {item.service || "—"}
                          </td>

                          <td className="px-4 py-4 font-bold text-slate-900">
                            {money(item.amount)}
                          </td>

                          <td className="px-4 py-4 text-sm text-slate-600">
                            {before == null ? "—" : money(before)}
                          </td>

                          <td className="px-4 py-4 text-sm text-slate-600">
                            {after == null ? "—" : money(after)}
                          </td>

                          <td className="max-w-[200px] truncate px-4 py-4 text-sm text-slate-500">
                            {item.remark || "—"}
                          </td>

                          <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500">
                            {item.createdAt
                              ? new Date(item.createdAt).toLocaleString(
                                  "en-IN"
                                )
                              : "—"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {!loading && filteredHistory.length === 0 && (
                  <div className="px-4 py-12 text-center">
                    <WalletIcon
                      size={30}
                      className="mx-auto text-slate-300"
                    />

                    <p className="mt-3 font-semibold text-slate-700">
                      No wallet transactions found
                    </p>

                    <p className="mt-1 text-sm text-slate-400">
                      Try another search or refresh the data.
                    </p>
                  </div>
                )}

                {loading && (
                  <div className="px-4 py-12 text-center text-sm text-slate-500">
                    Loading wallet data...
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2 border-t border-slate-100 px-5 py-4 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
                <span>
                  Showing {filteredHistory.length} of {history.length} entries
                </span>
                <span>Amounts shown in INR (₹)</span>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
