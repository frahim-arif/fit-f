
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import AdminSidebar from "../../../Components/AdminSidebar";

import {
  Settings,
  User,
  Mail,
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  Save,
  LogOut,
  RefreshCw,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

const API = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://rechargeb.onrender.com/api"
).replace(/\/$/, "");

function getAdminToken(admin) {
  if (typeof window === "undefined") return "";

  return (
    localStorage.getItem("adminToken") ||
    admin?.token ||
    ""
  );
}

export default function AdminSettingsPage() {
  const router = useRouter();

  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const storedAdmin = JSON.parse(
        localStorage.getItem("admin") ||
          localStorage.getItem("adminData") ||
          "{}"
      );

      const token = getAdminToken(storedAdmin);

      if (!token) {
        router.replace("/admin/login");
        return;
      }

      setAdmin(storedAdmin);
    } catch {
      router.replace("/admin/login");
    } finally {
      setLoading(false);
    }
  }, [router]);

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!newPassword || !confirmPassword) {
      setError("Please fill both password fields.");
      return;
    }

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const token = getAdminToken(admin);

    if (!token) {
      setError("Admin session expired. Please login again.");
      return;
    }

    if (!admin?.email) {
      setError("Admin email not found. Please login again.");
      return;
    }

    try {
      setSaving(true);

      const response = await axios.post(
        `${API}/admin/reset-password`,
        {
          email: admin.email,
          newPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data?.success === false) {
        throw new Error(
          response.data.message || "Password update failed."
        );
      }

      setMessage(
        response.data?.message ||
          "Password updated successfully."
      );

      setNewPassword("");
      setConfirmPassword("");
      setShowPassword(false);
      setShowConfirm(false);
    } catch (err) {
      console.error("Password Update Error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to update password."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    if (!window.confirm("Are you sure you want to logout?")) {
      return;
    }

    localStorage.removeItem("admin");
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminData");
    localStorage.removeItem("token");

    router.replace("/admin/login");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f7fe]">
        <RefreshCw
          className="animate-spin text-blue-600"
          size={30}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f7fe] lg:flex">
      <AdminSidebar />

      <div className="min-w-0 flex-1">
        {/* HEADER */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center border-b border-slate-100 bg-white px-4 shadow-sm sm:px-6 lg:px-9">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-2.5 text-blue-600">
              <Settings size={23} />
            </div>

            <div>
              <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
                Admin Settings
              </h1>

              <p className="hidden text-xs text-slate-500 sm:block">
                Manage your account and security
              </p>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1200px] p-4 sm:p-6 lg:p-9">
          {/* PAGE TITLE */}
          <div className="mb-8">
            <p className="text-sm font-medium text-blue-600">
              Admin / Settings
            </p>

            <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
              Settings
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage your admin account and security.
            </p>
          </div>

          {/* ADMIN PROFILE */}
          <section className="mb-7 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <User size={23} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Admin Profile
                </h2>

                <p className="text-sm text-slate-500">
                  Your account information
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* ADMIN NAME */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-600">
                  Admin Name
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4">
                  <User size={19} className="text-slate-400" />

                  <span className="font-medium text-slate-800">
                    {admin?.name || admin?.username || "Administrator"}
                  </span>
                </div>
              </div>

              {/* EMAIL */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-600">
                  Email Address
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4">
                  <Mail size={19} className="text-slate-400" />

                  <span className="break-all font-medium text-slate-800">
                    {admin?.email || "Not available"}
                  </span>
                </div>
              </div>

              {/* ROLE */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-600">
                  Account Role
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4">
                  <ShieldCheck size={19} className="text-green-600" />

                  <span className="font-medium capitalize text-slate-800">
                    {admin?.role || "Admin"}
                  </span>
                </div>
              </div>

              {/* STATUS */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-600">
                  Account Status
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4">
                  <span className="h-2.5 w-2.5 rounded-full bg-green-500" />

                  <span className="font-medium text-green-700">
                    {admin?.status || "Active"}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* CHANGE PASSWORD */}
          <section className="mb-7 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <Lock size={23} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Change Password
                </h2>

                <p className="text-sm text-slate-500">
                  Update your administrator password
                </p>
              </div>
            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <div className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />

                <p>{error}</p>
              </div>
            )}

            {/* SUCCESS MESSAGE */}
            {message && (
              <div className="mb-5 flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                <CheckCircle size={18} className="mt-0.5 shrink-0" />

                <p>{message}</p>
              </div>
            )}

            <form
              onSubmit={handlePasswordUpdate}
              className="space-y-5"
            >
              {/* NEW PASSWORD */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  New Password
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    minLength={6}
                    required
                    autoComplete="new-password"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 pr-12 text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600"
                  >
                    {showPassword ? (
                      <EyeOff size={20} />
                    ) : (
                      <Eye size={20} />
                    )}
                  </button>
                </div>
              </div>

              {/* CONFIRM PASSWORD */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Confirm New Password
                </label>

                <div className="relative">
                  <input
                    type={showConfirm ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    minLength={6}
                    required
                    autoComplete="new-password"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 pr-12 text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white"
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    aria-label={
                      showConfirm
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600"
                  >
                    {showConfirm ? (
                      <EyeOff size={20} />
                    ) : (
                      <Eye size={20} />
                    )}
                  </button>
                </div>
              </div>

              <p className="text-sm text-slate-500">
                Use at least 6 characters. Never share your password with anyone.
              </p>

              <button
                type="submit"
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-4 font-bold text-white shadow-lg transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {saving ? (
                  <RefreshCw size={19} className="animate-spin" />
                ) : (
                  <Save size={19} />
                )}

                {saving ? "Updating..." : "Update Password"}
              </button>
            </form>
          </section>

          {/* ACCOUNT SECURITY */}
          <section className="mb-7 rounded-3xl border border-amber-100 bg-amber-50 p-5 sm:p-8">
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-white p-3 text-amber-600">
                <ShieldCheck size={25} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  Account Security
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Keep your administrator account secure. Use a strong,
                  unique password and always logout when using a shared computer.
                </p>
              </div>
            </div>
          </section>

          {/* LOGOUT */}
          <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-bold text-slate-900">
                  Logout from Admin
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  End your current administrator session
                </p>
              </div>

              <button
                onClick={handleLogout}
                className="flex items-center justify-center gap-2 rounded-xl bg-red-50 px-6 py-3 font-semibold text-red-600 transition hover:bg-red-100"
              >
                <LogOut size={19} />
                Logout
              </button>
            </div>
          </section>

          <p className="mt-8 text-center text-xs text-slate-400">
            RechargeF Admin Panel
          </p>
        </main>
      </div>
    </div>
  );
}
