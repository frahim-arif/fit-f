
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";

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
} from "lucide-react";

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://rechargeb.onrender.com/api";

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
        notificationRes.data.notifications || []
      );

      setUsers(
        (userRes.data.users || []).filter(
          (user) => user.role !== "admin"
        )
      );
    } catch (err) {
      console.error(err);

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
          title,
          message,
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

      setSuccess(
        response.data.message || "Notification sent successfully!"
      );

      setTitle("");
      setMessage("");
      setSelectedUsers([]);
      setRecipientType("all");

      await fetchData();
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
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
    <main className="min-h-screen bg-[#f4f7fe] p-5 lg:p-8">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">

        <div>
          <h1 className="text-3xl lg:text-4xl font-bold text-slate-900">
            Notifications
          </h1>

          <p className="mt-2 text-slate-500">
            Send announcements and manage customer notifications
          </p>
        </div>

        <button
          onClick={fetchData}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={18}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>

      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">

        <div className="rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white shadow-lg">
          <div className="flex justify-between items-center">
            <p className="font-medium">Total Notifications</p>
            <Bell size={27} />
          </div>

          <h2 className="mt-6 text-4xl font-bold">
            {totalSent}
          </h2>
        </div>

        <div className="rounded-3xl bg-gradient-to-r from-emerald-500 to-green-600 p-6 text-white shadow-lg">
          <div className="flex justify-between items-center">
            <p className="font-medium">All Customers</p>
            <Users size={27} />
          </div>

          <h2 className="mt-6 text-4xl font-bold">
            {totalAll}
          </h2>
        </div>

        <div className="rounded-3xl bg-gradient-to-r from-purple-500 to-violet-600 p-6 text-white shadow-lg">
          <div className="flex justify-between items-center">
            <p className="font-medium">Selected Customers</p>
            <User size={27} />
          </div>

          <h2 className="mt-6 text-4xl font-bold">
            {totalSelected}
          </h2>
        </div>

      </div>

      {/* Messages */}
      {error && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-red-600">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-green-700">
          <CheckCircle size={18} />
          {success}
        </div>
      )}

      {/* Send Notification */}
      <div className="rounded-3xl bg-white p-6 lg:p-8 shadow-sm mb-8">

        <div className="flex items-center gap-3 mb-7">

          <div className="rounded-2xl bg-blue-50 p-3 text-blue-600">
            <Megaphone size={26} />
          </div>

          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Send Notification
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Create a new customer announcement
            </p>
          </div>

        </div>

        <form onSubmit={sendNotification} className="space-y-6">

          {/* Title */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Notification Title
            </label>

            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              placeholder="Enter notification title"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-800 outline-none focus:border-blue-500"
            />

            <p className="mt-1 text-right text-xs text-slate-400">
              {title.length}/120
            </p>
          </div>

          {/* Message */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Message
            </label>

            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={2000}
              rows={5}
              placeholder="Write your notification message..."
              className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-800 outline-none focus:border-blue-500"
            />

            <p className="mt-1 text-right text-xs text-slate-400">
              {message.length}/2000
            </p>
          </div>

          {/* Recipients */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-3">
              Send To
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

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
                <Users className="text-blue-600 mb-3" size={25} />

                <p className="font-bold text-slate-800">
                  All Customers
                </p>

                <p className="text-sm text-slate-500 mt-1">
                  Send to all registered customers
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
                <User className="text-purple-600 mb-3" size={25} />

                <p className="font-bold text-slate-800">
                  Selected Customers
                </p>

                <p className="text-sm text-slate-500 mt-1">
                  Choose specific customers
                </p>
              </button>

            </div>
          </div>

          {/* Customer Selection */}
          {recipientType === "selected" && (
            <div className="rounded-2xl border border-slate-200 p-4">

              <div className="flex justify-between items-center mb-4 gap-3">

                <h3 className="font-bold text-slate-800">
                  Select Customers ({selectedUsers.length})
                </h3>

                <button
                  type="button"
                  onClick={selectAllUsers}
                  className="text-sm font-semibold text-blue-600"
                >
                  {selectedUsers.length === users.length
                    ? "Deselect All"
                    : "Select All"}
                </button>

              </div>

              <div className="max-h-64 overflow-y-auto space-y-2">

                {users.length === 0 ? (
                  <p className="text-sm text-slate-500 py-4">
                    No customers available.
                  </p>
                ) : (
                  users.map((user) => (
                    <label
                      key={user._id}
                      className="flex items-center gap-3 rounded-xl p-3 hover:bg-slate-50 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedUsers.includes(user._id)}
                        onChange={() => toggleUser(user._id)}
                        className="h-4 w-4 accent-blue-600"
                      />

                      <div>
                        <p className="font-semibold text-sm text-slate-800">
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

          {/* Submit */}
          <button
            type="submit"
            disabled={sending}
            className="flex w-full sm:w-auto items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-4 font-bold text-white shadow-lg hover:opacity-95 disabled:opacity-60"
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

      {/* Notification History */}
      <div className="rounded-3xl bg-white p-5 lg:p-8 shadow-sm">

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-7">

          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Notification History
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Previously created notifications
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <Search size={18} className="text-slate-400" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notifications..."
              className="w-full sm:w-52 bg-transparent text-slate-700 outline-none"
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
                className="rounded-2xl border border-slate-100 p-5 hover:bg-slate-50 transition"
              >

                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">

                  <div className="flex gap-4">

                    <div className="h-12 w-12 shrink-0 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                      <Bell size={23} />
                    </div>

                    <div className="min-w-0">

                      <h3 className="font-bold text-slate-900 text-lg">
                        {item.title}
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-slate-600 whitespace-pre-wrap break-words">
                        {item.message}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 mt-4">

                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          item.recipientType === "all"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-purple-100 text-purple-700"
                        }`}>
                          {item.recipientType === "all"
                            ? "All Customers"
                            : `${item.userIds?.length || 0} Selected`}
                        </span>

                        <span className="flex items-center gap-1 text-xs text-slate-400">
                          <Clock size={13} />
                          {new Date(item.createdAt).toLocaleString("en-IN")}
                        </span>

                      </div>

                    </div>

                  </div>

                  <button
                    onClick={() => deleteNotification(item._id)}
                    disabled={deleting === item._id}
                    title="Delete Notification"
                    className="self-end sm:self-start rounded-xl bg-red-50 p-3 text-red-500 hover:bg-red-100 disabled:opacity-50"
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

    </main>
  );
}
