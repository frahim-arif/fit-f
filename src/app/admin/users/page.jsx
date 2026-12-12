
"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import axios from "axios";

import AdminSidebar from "../../../Components/AdminSidebar";

import {
  Users,
  Smartphone,
  Wallet,
  RefreshCw,
  Search,
  Trash2,
  User,
  Mail,
  Phone,
  ShieldCheck,
  Eye,
  Ban,
  CheckCircle,
  Plus,
  Minus,
  History,
  X,
} from "lucide-react";

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://rechargeb.onrender.com/api";

function getAdminToken() {
  if (typeof window === "undefined") return "";

  const directToken = localStorage.getItem("adminToken");
  if (directToken) return directToken;

  try {
    const admin = JSON.parse(localStorage.getItem("admin") || "{}");

    if (admin.token) return admin.token;

    const adminData = JSON.parse(
      localStorage.getItem("adminData") || "{}"
    );

    return adminData.token || localStorage.getItem("token") || "";
  } catch {
    return localStorage.getItem("token") || "";
  }
}

function getAuthConfig() {
  const token = getAdminToken();

  return {
    headers: token
      ? { Authorization: `Bearer ${token}` }
      : {},
  };
}

function formatMoney(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));
}

function formatDate(date) {
  if (!date) return "-";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "-";

  return parsedDate.toLocaleString("en-IN");
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedUser, setSelectedUser] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [walletHistory, setWalletHistory] = useState([]);
  const [userSummary, setUserSummary] = useState(null);

  const [walletModal, setWalletModal] = useState(null);
  const [walletAmount, setWalletAmount] = useState("");
  const [walletLoading, setWalletLoading] = useState(false);

  const [actionLoading, setActionLoading] = useState("");
  const [deleting, setDeleting] = useState("");

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = getAdminToken();

      if (!token) {
        setUsers([]);
        setError("Admin session not found. Please login again.");
        return;
      }

      const response = await axios.get(
        `${API}/admin/users`,
        getAuthConfig()
      );

      if (response.data?.success) {
        setUsers(
          Array.isArray(response.data.users)
            ? response.data.users
            : []
        );
      } else {
        setUsers([]);
        setError(
          response.data?.message || "Unable to retrieve users."
        );
      }
    } catch (err) {
      console.error("Fetch users error:", err);

      setUsers([]);

      setError(
        err.response?.data?.message ||
          "Unable to load users. Please check backend connection."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const filteredUsers = useMemo(() => {
    const value = search.toLowerCase().trim();

    if (!value) return users;

    return users.filter((user) =>
      [user.name, user.email, user.mobile].some((item) =>
        String(item || "").toLowerCase().includes(value)
      )
    );
  }, [users, search]);

  const totalWallet = useMemo(
    () =>
      users.reduce(
        (total, user) => total + Number(user.wallet || 0),
        0
      ),
    [users]
  );

  const activeUsers = users.filter(
    (user) => user.status === "Active"
  ).length;

  const blockedUsers = users.filter(
    (user) => user.status === "Blocked"
  ).length;

  // Customer details and wallet ledger
  const openDetails = async (user) => {
    setSelectedUser(user);
    setDetailsLoading(true);
    setWalletHistory([]);
    setUserSummary(null);

    try {
      const [detailsResponse, historyResponse] = await Promise.all([
        axios.get(
          `${API}/admin/users/${user._id}`,
          getAuthConfig()
        ),
        axios.get(
          `${API}/wallet/admin/all`,
          getAuthConfig()
        ),
      ]);

      if (detailsResponse.data?.success) {
        setSelectedUser(detailsResponse.data.user);
        setUserSummary(detailsResponse.data.summary || null);
      }

      if (historyResponse.data?.success) {
        const allTransactions =
          historyResponse.data.transactions || [];

        setWalletHistory(
          allTransactions.filter((item) => {
            const transactionUserId =
              item.userId?._id || item.userId;

            return (
              String(transactionUserId) === String(user._id)
            );
          })
        );
      }
    } catch (err) {
      console.error("User details error:", err);

      alert(
        err.response?.data?.message ||
          "Unable to load customer details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  // Block / Unblock
  const changeUserStatus = async (user) => {
    if (user.role === "admin") return;

    const nextStatus =
      user.status === "Blocked" ? "Active" : "Blocked";

    const confirmed = window.confirm(
      `Are you sure you want to ${
        nextStatus === "Blocked" ? "block" : "unblock"
      } ${user.name || "this user"}?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(user._id);

      const response = await axios.patch(
        `${API}/admin/users/${user._id}/status`,
        { status: nextStatus },
        getAuthConfig()
      );

      if (response.data?.success) {
        setUsers((previous) =>
          previous.map((item) =>
            item._id === user._id
              ? { ...item, status: nextStatus }
              : item
          )
        );

        if (selectedUser?._id === user._id) {
          setSelectedUser((previous) => ({
            ...previous,
            status: nextStatus,
          }));
        }

        alert(
          response.data.message || "User status updated."
        );
      }
    } catch (err) {
      console.error("Status update error:", err);

      alert(
        err.response?.data?.message ||
          "Unable to update user status."
      );
    } finally {
      setActionLoading("");
    }
  };

  // Open wallet modal
  const openWalletModal = (user, type) => {
    if (user.role === "admin") {
      alert("Admin account wallet cannot be changed here.");
      return;
    }

    setWalletAmount("");
    setWalletModal({ user, type });
  };

  // Add / Deduct wallet
  const submitWalletAction = async (e) => {
    e.preventDefault();

    if (!walletModal) return;

    const amount = Number(walletAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
      alert("Please enter a valid amount.");
      return;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(walletAmount.trim())) {
      alert("Maximum 2 decimal places are allowed.");
      return;
    }

    const { type, user } = walletModal;

    if (
      type === "deduct" &&
      amount > Number(user.wallet || 0)
    ) {
      alert("Insufficient wallet balance.");
      return;
    }

    const confirmed = window.confirm(
      `${type === "add" ? "Add" : "Deduct"} ${formatMoney(
        amount
      )} ${
        type === "add" ? "to" : "from"
      } ${user.name || "user"}'s wallet?`
    );

    if (!confirmed) return;

    try {
      setWalletLoading(true);

      const endpoint =
        type === "add"
          ? `${API}/wallet/admin/add`
          : `${API}/wallet/admin/deduct`;

      const response = await axios.post(
        endpoint,
        {
          userId: user._id,
          amount,
        },
        getAuthConfig()
      );

      if (response.data?.success) {
        const updatedWallet = Number(
          response.data.wallet ?? (
            type === "add"
              ? Number(user.wallet || 0) + amount
              : Number(user.wallet || 0) - amount
          )
        );

        setUsers((previous) =>
          previous.map((item) =>
            item._id === user._id
              ? { ...item, wallet: updatedWallet }
              : item
          )
        );

        setSelectedUser((previous) =>
          previous?._id === user._id
            ? { ...previous, wallet: updatedWallet }
            : previous
        );

        setWalletModal(null);
        setWalletAmount("");

        alert(
          response.data.message || "Wallet updated successfully."
        );

        await fetchUsers();

        if (selectedUser?._id === user._id) {
          await openDetails({
            ...user,
            wallet: updatedWallet,
          });
        }
      } else {
        alert(
          response.data?.message || "Wallet update failed."
        );
      }
    } catch (err) {
      console.error("Wallet action error:", err);

      alert(
        err.response?.data?.message ||
          "Wallet update failed."
      );
    } finally {
      setWalletLoading(false);
    }
  };

  // Delete customer
  const deleteUser = async (user) => {
    if (user.role === "admin") {
      alert("Admin account cannot be deleted here.");
      return;
    }

    if (
      !window.confirm(
        `Are you sure you want to permanently delete ${
          user.name || "this user"
        }?`
      )
    ) {
      return;
    }

    try {
      setDeleting(user._id);

      const response = await axios.delete(
        `${API}/admin/user/${user._id}`,
        getAuthConfig()
      );

      if (response.data?.success) {
        setUsers((previous) =>
          previous.filter((item) => item._id !== user._id)
        );

        if (selectedUser?._id === user._id) {
          setSelectedUser(null);
        }

        alert(
          response.data.message || "User deleted successfully."
        );
      } else {
        alert(
          response.data?.message || "Unable to delete user."
        );
      }
    } catch (err) {
      console.error("Delete user error:", err);

      alert(
        err.response?.data?.message ||
          "Unable to delete user."
      );
    } finally {
      setDeleting("");
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f7fb] lg:flex">
      <AdminSidebar />

      <div className="min-w-0 flex-1">
        {/* HEADER */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-100 bg-white px-4 shadow-sm sm:px-6 lg:px-9">
          <div>
            <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
              Users Management
            </h2>
            <p className="hidden text-xs text-slate-500 sm:block">
              Manage your registered customers
            </p>
          </div>

          <button
            onClick={fetchUsers}
            disabled={loading}
            title="Refresh Users"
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
              Admin / Users
            </p>

            <h1 className="mt-2 text-2xl font-bold text-slate-800 sm:text-3xl">
              Customer Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              View and manage all registered customers from one place.
            </p>
          </div>

          {/* ERROR */}
          {error && (
            <div className="mb-6 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
              <p>{error}</p>

              <button
                onClick={fetchUsers}
                className="font-semibold underline"
              >
                Try Again
              </button>
            </div>
          )}

          {/* STATISTICS */}
          <div className="mb-7 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                title: "Total Users",
                value: users.length,
                icon: Users,
                color: "blue",
              },
              {
                title: "Active Users",
                value: activeUsers,
                icon: ShieldCheck,
                color: "green",
              },
              {
                title: "Blocked Users",
                value: blockedUsers,
                icon: Ban,
                color: "red",
              },
              {
                title: "Total Wallet Balance",
                value: formatMoney(totalWallet),
                icon: Wallet,
                color: "emerald",
              },
            ].map((item) => {
              const Icon = item.icon;

              const colorClasses = {
                blue: "bg-blue-50 text-blue-600",
                green: "bg-green-50 text-green-600",
                red: "bg-red-50 text-red-600",
                emerald: "bg-emerald-50 text-emerald-600",
              };

              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-500">
                        {item.title}
                      </p>

                      <h2 className="mt-3 text-2xl font-bold text-slate-800">
                        {loading ? "—" : item.value}
                      </h2>
                    </div>

                    <div
                      className={`rounded-2xl p-4 ${colorClasses[item.color]}`}
                    >
                      <Icon size={25} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* SEARCH */}
          <div className="mb-6 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
            <div className="relative">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email or mobile..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white"
              />
            </div>
          </div>

          {/* USERS TABLE */}
          <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
            <div className="flex flex-col gap-2 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between lg:px-7">
              <div>
                <h2 className="font-bold text-slate-800">
                  All Customers
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Showing {filteredUsers.length} of {users.length} users
                </p>
              </div>

              <span className="text-xs font-medium text-slate-400">
                CUSTOMER DIRECTORY
              </span>
            </div>

            {loading ? (
              <div className="py-16 text-center">
                <RefreshCw
                  size={30}
                  className="mx-auto animate-spin text-blue-500"
                />

                <p className="mt-4 text-sm text-slate-500">
                  Loading users...
                </p>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="py-16 text-center">
                <Users
                  size={42}
                  className="mx-auto text-slate-300"
                />

                <h3 className="mt-4 font-semibold text-slate-700">
                  No users found
                </h3>

                <p className="mt-1 text-sm text-slate-400">
                  {search
                    ? "Try another search keyword."
                    : "No customers have registered yet."}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1050px] text-left">
                  <thead className="bg-slate-50">
                    <tr>
                      {[
                        "Customer",
                        "Contact Details",
                        "Wallet Balance",
                        "Status",
                        "Actions",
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
                    {filteredUsers.map((user) => {
                      const isAdmin = user.role === "admin";

                      return (
                        <tr
                          key={user._id}
                          className="transition hover:bg-slate-50/70"
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                                <User size={19} />
                              </div>

                              <div>
                                <p className="text-sm font-semibold text-slate-800">
                                  {user.name || "Unknown"}
                                </p>

                                <p className="mt-1 text-xs text-slate-400">
                                  ID: {user._id?.slice(-8)}{" "}
                                  {isAdmin ? "• Admin" : ""}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2 text-sm text-slate-700">
                              <Mail
                                size={14}
                                className="shrink-0 text-slate-400"
                              />
                              {user.email || "-"}
                            </div>

                            <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                              <Phone
                                size={13}
                                className="shrink-0 text-slate-400"
                              />
                              {user.mobile || "No mobile"}
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <span className="text-sm font-bold text-emerald-600">
                              {formatMoney(user.wallet)}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                                user.status === "Active"
                                  ? "bg-green-50 text-green-700"
                                  : "bg-red-50 text-red-600"
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  user.status === "Active"
                                    ? "bg-green-500"
                                    : "bg-red-500"
                                }`}
                              />

                              {user.status || "Unknown"}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => openDetails(user)}
                                title="View Details"
                                className="rounded-lg bg-blue-50 p-2.5 text-blue-600 hover:bg-blue-100"
                              >
                                <Eye size={17} />
                              </button>

                              {!isAdmin && (
                                <>
                                  <button
                                    onClick={() =>
                                      openWalletModal(user, "add")
                                    }
                                    title="Add Wallet"
                                    className="rounded-lg bg-green-50 p-2.5 text-green-600 hover:bg-green-100"
                                  >
                                    <Plus size={17} />
                                  </button>

                                  <button
                                    onClick={() =>
                                      openWalletModal(user, "deduct")
                                    }
                                    title="Deduct Wallet"
                                    className="rounded-lg bg-orange-50 p-2.5 text-orange-600 hover:bg-orange-100"
                                  >
                                    <Minus size={17} />
                                  </button>

                                  <button
                                    onClick={() =>
                                      changeUserStatus(user)
                                    }
                                    disabled={actionLoading === user._id}
                                    title={
                                      user.status === "Blocked"
                                        ? "Unblock User"
                                        : "Block User"
                                    }
                                    className={`rounded-lg p-2.5 disabled:opacity-50 ${
                                      user.status === "Blocked"
                                        ? "bg-green-50 text-green-600 hover:bg-green-100"
                                        : "bg-red-50 text-red-600 hover:bg-red-100"
                                    }`}
                                  >
                                    {actionLoading === user._id ? (
                                      <RefreshCw
                                        size={17}
                                        className="animate-spin"
                                      />
                                    ) : user.status === "Blocked" ? (
                                      <CheckCircle size={17} />
                                    ) : (
                                      <Ban size={17} />
                                    )}
                                  </button>

                                  <button
                                    onClick={() => deleteUser(user)}
                                    disabled={deleting === user._id}
                                    title="Delete User"
                                    className="rounded-lg bg-red-50 p-2.5 text-red-500 hover:bg-red-100 disabled:opacity-50"
                                  >
                                    {deleting === user._id ? (
                                      <RefreshCw
                                        size={17}
                                        className="animate-spin"
                                      />
                                    ) : (
                                      <Trash2 size={17} />
                                    )}
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <p className="mt-6 text-center text-xs text-slate-400">
            RechargeF Admin Panel
          </p>
        </main>
      </div>

      {/* CUSTOMER DETAILS MODAL */}
      {selectedUser && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-3 sm:p-5">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between border-b bg-white px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Customer Details
                </h2>

                <p className="text-xs text-slate-500">
                  Customer profile and wallet ledger
                </p>
              </div>

              <button
                onClick={() => setSelectedUser(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={21} />
              </button>
            </div>

            <div className="p-5">
              {detailsLoading ? (
                <div className="py-12 text-center">
                  <RefreshCw
                    className="mx-auto animate-spin text-blue-500"
                    size={28}
                  />

                  <p className="mt-3 text-sm text-slate-500">
                    Loading customer details...
                  </p>
                </div>
              ) : (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {[
                      ["Name", selectedUser.name],
                      ["Email", selectedUser.email],
                      ["Mobile", selectedUser.mobile || "-"],
                      ["Account Role", selectedUser.role],
                      ["Account Status", selectedUser.status],
                      ["Wallet Balance", formatMoney(selectedUser.wallet)],
                      [
                        "Total Recharges",
                        userSummary?.totalRecharges ?? "-",
                      ],
                      [
                        "Wallet Transactions",
                        userSummary?.totalWalletTransactions ?? "-",
                      ],
                      [
                        "Total Recharge",
                        formatMoney(selectedUser.totalRecharge),
                      ],
                      ["Cashback", formatMoney(selectedUser.cashback)],
                      ["Joined", formatDate(selectedUser.createdAt)],
                      ["User ID", selectedUser._id],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="rounded-xl border border-slate-100 bg-slate-50 p-3"
                      >
                        <p className="text-xs text-slate-500">
                          {label}
                        </p>

                        <p className="mt-1 break-all text-sm font-semibold text-slate-800">
                          {value || "-"}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 flex items-center justify-between">
                    <h3 className="font-bold text-slate-800">
                      Wallet Ledger
                    </h3>

                    <span className="text-xs text-slate-500">
                      {walletHistory.length} records
                    </span>
                  </div>

                  {walletHistory.length === 0 ? (
                    <div className="mt-3 rounded-xl border border-dashed p-6 text-center">
                      <History
                        className="mx-auto text-slate-300"
                        size={28}
                      />

                      <p className="mt-2 text-sm text-slate-500">
                        No wallet transactions found.
                      </p>
                    </div>
                  ) : (
                    <div className="mt-3 overflow-x-auto rounded-xl border">
                      <table className="w-full min-w-[550px] text-left text-sm">
                        <thead className="bg-slate-50 text-xs text-slate-500">
                          <tr>
                            <th className="p-3">Date</th>
                            <th className="p-3">Type</th>
                            <th className="p-3">Amount</th>
                            <th className="p-3">Balance After</th>
                            <th className="p-3">Remark</th>
                          </tr>
                        </thead>

                        <tbody className="divide-y">
                          {walletHistory.map((item) => (
                            <tr key={item._id}>
                              <td className="p-3 text-xs">
                                {formatDate(item.createdAt)}
                              </td>

                              <td
                                className={`p-3 font-semibold ${
                                  ["Credit", "Refund", "Commission"].includes(
                                    item.type
                                  )
                                    ? "text-green-600"
                                    : "text-red-600"
                                }`}
                              >
                                {item.type || "-"}
                              </td>

                              <td className="p-3 font-semibold">
                                {formatMoney(item.amount)}
                              </td>

                              <td className="p-3">
                                {formatMoney(item.balanceAfter)}
                              </td>

                              <td className="p-3 text-xs text-slate-500">
                                {item.remark || "-"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* WALLET ADD / DEDUCT MODAL */}
      {walletModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={submitWalletAction}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  {walletModal.type === "add"
                    ? "Add Wallet Money"
                    : "Deduct Wallet Money"}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {walletModal.user.name}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setWalletModal(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mb-4 rounded-xl bg-slate-50 p-4">
              <p className="text-xs text-slate-500">
                Current Wallet Balance
              </p>

              <p className="mt-1 text-2xl font-bold text-slate-800">
                {formatMoney(walletModal.user.wallet)}
              </p>
            </div>

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Amount (₹)
            </label>

            <input
              type="number"
              min="0.01"
              step="0.01"
              required
              autoFocus
              value={walletAmount}
              onChange={(e) => setWalletAmount(e.target.value)}
              placeholder="Enter amount"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-lg outline-none focus:border-blue-500"
            />

            <p className="mt-2 text-xs text-slate-400">
              Remark automatically save hoga. Maximum 2 decimal places.
            </p>

            <button
              type="submit"
              disabled={walletLoading}
              className={`mt-6 flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold text-white disabled:opacity-60 ${
                walletModal.type === "add"
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-orange-600 hover:bg-orange-700"
              }`}
            >
              {walletLoading ? (
                <RefreshCw size={18} className="animate-spin" />
              ) : walletModal.type === "add" ? (
                <Plus size={18} />
              ) : (
                <Minus size={18} />
              )}

              {walletLoading
                ? "Please wait..."
                : walletModal.type === "add"
                ? "Confirm Add Money"
                : "Confirm Deduct Money"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
