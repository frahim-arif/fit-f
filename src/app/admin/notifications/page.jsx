
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";

import AdminSidebar from "../../../Components/AdminSidebar";

import {
  Bell,
  Send,
  Users,
  User,
  Trash2,
  RefreshCw,
  Search,
  CheckCircle,
  Clock,
  Megaphone,
  AlertCircle,
} from "lucide-react";

const API = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://rechargeb.onrender.com/api"
).replace(/\/$/, "");

export default function AdminNotificationsPage() {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [recipientType, setRecipientType] = useState("all");

  const [users, setUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);

  const [notifications, setNotifications] = useState([]);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [deleting, setDeleting] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getToken = () => {
    if (typeof window === "undefined") return "";

    const directToken = localStorage.getItem("adminToken");

    if (directToken) return directToken;

    try {
      const admin = JSON.parse(
        localStorage.getItem("admin") || "{}"
      );

      return admin.token || "";
    } catch {
      return "";
    }
  };

  const getHeaders = () => ({
    Authorization: `Bearer ${getToken()}`,
  });

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      if (!token) {
        setError("Admin session missing. Please login again.");
        return;
      }

      const [notificationRes, userRes] = await Promise.all([
        axios.get(`${API}/notifications/admin`, {
          headers: { Authorization: `Bearer ${token}` },
        }),

        axios.get(`${API}/admin/users`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      setNotifications(
        notificationRes.data?.notifications ||
        notificationRes.data?.data?.notifications ||
        []
      );

      setUsers(
        (
          userRes.data?.users ||
          userRes.data?.data?.users ||
          []
        ).filter((user) => user.role !== "admin")
      );
    } catch (err) {
      console.error("Notification fetch error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const toggleUser = (id) => {
    setSelectedUsers((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const selectAllUsers = () => {
    if (selectedUsers.length === users.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(users.map((user) => user._id));
    }
  };

  const sendNotification = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!title.trim() || !message.trim()) {
      setError("Please enter notification title and message.");
      return;
    }

    if (
      recipientType === "selected" &&
      selectedUsers.length === 0
    ) {
      setError("Please select at least one customer.");
      return;
    }

    try {
      setSending(true);

      const response = await axios.post(
        `${API}/notifications/admin`,
        {
          title: title.trim(),
          message: message.trim(),
          recipientType,
          userIds:
            recipientType === "selected"
              ? selectedUsers
              : [],
        },
        {
          headers: getHeaders(),
        }
      );

      if (response.data?.success === false) {
        throw new Error(
          response.data?.message || "Notification could not be sent."
        );
      }

      setSuccess(
        response.data?.message ||
        "Notification sent successfully!"
      );

      setTitle("");
      setMessage("");
      setSelectedUsers([]);
      setRecipientType("all");

      await fetchData();
    } catch (err) {
      console.error("Notification send error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to send notification."
      );
    } finally {
      setSending(false);
    }
  };

  const deleteNotification = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this notification?"
      )
    ) {
      return;
    }

    try {
      setDeleting(id);
      setError("");
      setSuccess("");

      await axios.delete(
        `${API}/notifications/admin/${id}`,
        {
          headers: getHeaders(),
        }
      );

      setNotifications((previous) =>
        previous.filter((item) => item._id !== id)
      );

      setSuccess("Notification deleted successfully.");
    } catch (err) {
      console.error("Notification delete error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to delete notification."
      );
    } finally {
      setDeleting("");
    }
  };

  const filteredNotifications = useMemo(() => {
    const q = search.toLowerCase().trim();

    if (!q) return notifications;

    return notifications.filter(
      (item) =>
        item.title?.toLowerCase().includes(q) ||
        item.message?.toLowerCase().includes(q) ||
        item.recipientType?.toLowerCase().includes(q)
    );
  }, [notifications, search]);

  const totalSent = notifications.length;

  const totalAll = notifications.filter(
    (item) => item.recipientType === "all"
  ).length;

  const totalSelected = notifications.filter(
    (item) => item.recipientType === "selected"
  ).length;

  return (
    <div className="min-h-screen bg-[#f4f7fe] lg:flex">

      {/* COMMON ADMIN SIDEBAR */}
      <AdminSidebar />

      {/* MAIN CONTENT */}
      <main className="min-w-0 flex-1">

        {/* HEADER */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-gray-100 bg-white px-4 shadow-sm sm:px-6 lg:px-8">

          <div>
            <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
              Notifications
            </h1>

            <p className="hidden text-xs text-slate-500 sm:block">
              Customer notification management
            </p>
          </div>

          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

        </header>

        {/* PAGE CONTENT */}
        <div className="mx-auto max-w-[1600px] space-y-7 p-4 sm:p-6 lg:p-8">

          {/* PAGE TITLE */}
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-blue-600">
              <Bell size={17} />
              RechargeF Admin
            </div>

            <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
              Notification Management
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Send announcements and manage customer notifications.
            </p>
          </div>

          {/* ERROR */}
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          {/* SUCCESS */}
          {success && (
            <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
              <CheckCircle size={18} />
              {success}
            </div>
          )}

          {/* STATISTICS */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">

            <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white shadow-sm">
              <div className="flex items-center justify-between">
                <p className="font-medium">Total Notifications</p>
                <Bell size={27} />
              </div>

              <h2 className="mt-6 text-4xl font-bold">
                {totalSent}
              </h2>
            </div>

            <div className="rounded-2xl bg-gradient-to-r from-emerald-500 to-green-600 p-6 text-white shadow-sm">
              <div className="flex items-center justify-between">
                <p className="font-medium">All Customers</p>
                <Users size={27} />
              </div>

              <h2 className="mt-6 text-4xl font-bold">
                {totalAll}
              </h2>
            </div>

            <div className="rounded-2xl bg-gradient-to-r from-purple-500 to-violet-600 p-6 text-white shadow-sm">
              <div className="flex items-center justify-between">
                <p className="font-medium">Selected Customers</p>
                <User size={27} />
              </div>

              <h2 className="mt-6 text-4xl font-bold">
                {totalSelected}
              </h2>
            </div>

          </div>

          {/* SEND NOTIFICATION */}
          <div className="mb-8 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6 lg:p-8">

            <div className="mb-7 flex items-center gap-3">

              <div className="rounded-2xl bg-blue-50 p-3 text-blue-600">
                <Megaphone size={26} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Send Notification
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Create a new customer announcement.
                </p>
              </div>

            </div>

            <form onSubmit={sendNotification} className="space-y-6">

              {/* TITLE */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Notification Title
                </label>

                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={120}
                  placeholder="Enter notification title"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-800 outline-none focus:border-blue-500"
                />

                <p className="mt-1 text-right text-xs text-slate-400">
                  {title.length}/120
                </p>
              </div>

              {/* MESSAGE */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Message
                </label>

                <textarea
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={2000}
                  rows={5}
                  placeholder="Write your notification message..."
                  className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-800 outline-none focus:border-blue-500"
                />

                <p className="mt-1 text-right text-xs text-slate-400">
                  {message.length}/2000
                </p>
              </div>

              {/* RECIPIENTS */}
              <div>
                <label className="mb-3 block text-sm font-semibold text-slate-700">
                  Send To
                </label>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <button
                    type="button"
                    onClick={() => {
                      setRecipientType("all");
                      setSelectedUsers([]);
                    }}
                    className={`rounded-2xl border p-5 text-left transition ${
                      recipientType === "all"
                        ? "border-blue-500 bg-blue-50"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <Users className="mb-3 text-blue-600" size={25} />

                    <p className="font-bold text-slate-800">
                      All Customers
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Send to all registered customers.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRecipientType("selected")}
                    className={`rounded-2xl border p-5 text-left transition ${
                      recipientType === "selected"
                        ? "border-blue-500 bg-blue-50"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <User className="mb-3 text-purple-600" size={25} />

                    <p className="font-bold text-slate-800">
                      Selected Customers
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Choose specific customers.
                    </p>
                  </button>

                </div>
              </div>

              {/* CUSTOMER SELECTION */}
              {recipientType === "selected" && (
                <div className="rounded-2xl border border-slate-200 p-4">

                  <div className="mb-4 flex items-center justify-between gap-3">

                    <h3 className="font-bold text-slate-800">
                      Select Customers ({selectedUsers.length})
                    </h3>

                    <button
                      type="button"
                      onClick={selectAllUsers}
                      disabled={users.length === 0}
                      className="text-sm font-semibold text-blue-600 disabled:opacity-40"
                    >
                      {selectedUsers.length === users.length && users.length > 0
                        ? "Deselect All"
                        : "Select All"}
                    </button>

                  </div>

                  <div className="max-h-64 space-y-2 overflow-y-auto">

                    {users.length === 0 ? (
                      <p className="py-4 text-sm text-slate-500">
                        No customers available.
                      </p>
                    ) : (
                      users.map((user) => (
                        <label
                          key={user._id}
                          className="flex cursor-pointer items-center gap-3 rounded-xl p-3 hover:bg-slate-50"
                        >
                          <input
                            type="checkbox"
                            checked={selectedUsers.includes(user._id)}
                            onChange={() => toggleUser(user._id)}
                            className="h-4 w-4 accent-blue-600"
                          />

                          <div>
                            <p className="text-sm font-semibold text-slate-800">
                              {user.name || "Customer"}
                            </p>

                            <p className="text-xs text-slate-500">
                              {user.email || user.mobile || "No contact"}
                            </p>
                          </div>
                        </label>
                      ))
                    )}

                  </div>
                </div>
              )}

              {/* SUBMIT */}
              <button
                type="submit"
                disabled={sending}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-blue-600 px-8 py-4 font-bold text-white transition hover:bg-blue-700 disabled:opacity-60 sm:w-auto"
              >
                {sending ? (
                  <RefreshCw size={20} className="animate-spin" />
                ) : (
                  <Send size={20} />
                )}

                {sending ? "Sending..." : "Send Notification"}
              </button>

            </form>
          </div>

          {/* NOTIFICATION HISTORY */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6 lg:p-8">

            <div className="mb-7 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Notification History
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Previously created notifications.
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <Search size={18} className="text-slate-400" />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search notifications..."
                  className="w-full bg-transparent text-sm text-slate-700 outline-none sm:w-52"
                />
              </div>

            </div>

            {loading ? (
              <div className="py-14 text-center">
                <RefreshCw
                  size={30}
                  className="mx-auto animate-spin text-blue-500"
                />

                <p className="mt-3 text-slate-500">
                  Loading notification history...
                </p>
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="py-14 text-center">

                <Bell
                  size={42}
                  className="mx-auto text-slate-300"
                />

                <h3 className="mt-4 font-bold text-slate-700">
                  No notifications found
                </h3>

                <p className="mt-1 text-sm text-slate-400">
                  Your sent notifications will appear here.
                </p>

              </div>
            ) : (
              <div className="space-y-4">

                {filteredNotifications.map((item) => (

                  <div
                    key={item._id}
                    className="rounded-2xl border border-slate-100 p-5 transition hover:bg-slate-50"
                  >

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

                      <div className="flex min-w-0 gap-4">

                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                          <Bell size={23} />
                        </div>

                        <div className="min-w-0">

                          <h3 className="text-lg font-bold text-slate-900">
                            {item.title}
                          </h3>

                          <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                            {item.message}
                          </p>

                          <div className="mt-4 flex flex-wrap items-center gap-3">

                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                item.recipientType === "all"
                                  ? "bg-blue-100 text-blue-700"
                                  : "bg-purple-100 text-purple-700"
                              }`}
                            >
                              {item.recipientType === "all"
                                ? "All Customers"
                                : `${item.userIds?.length || 0} Selected`}
                            </span>

                            <span className="flex items-center gap-1 text-xs text-slate-400">
                              <Clock size={13} />
                              {item.createdAt
                                ? new Date(item.createdAt).toLocaleString("en-IN")
                                : "-"}
                            </span>

                          </div>

                        </div>
                      </div>

                      <button
                        onClick={() => deleteNotification(item._id)}
                        disabled={deleting === item._id}
                        title="Delete Notification"
                        className="self-end rounded-xl bg-red-50 p-3 text-red-500 transition hover:bg-red-100 disabled:opacity-50 sm:self-start"
                      >
                        {deleting === item._id ? (
                          <RefreshCw
                            size={19}
                            className="animate-spin"
                          />
                        ) : (
                          <Trash2 size={19} />
                        )}
                      </button>

                    </div>

                  </div>

                ))}

              </div>
            )}

          </div>

        </div>
      </main>
    </div>
  );
}
