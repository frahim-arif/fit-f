
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");

    if (!email.trim() || !password) {
      setError("Email and password are required");
      return;
    }

    try {
      setLoading(true);

     const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://rechargeb.onrender.com/api";

const response = await fetch(`${API_URL}/admin/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Admin login failed");
      }

      if (!data.token || !data.admin) {
        throw new Error("Invalid server response");
      }

      // Save admin details and authentication token
      localStorage.setItem(
        "admin",
        JSON.stringify({
          ...data.admin,
          token: data.token,
        })
      );

      localStorage.setItem("adminToken", data.token);
      localStorage.setItem("adminData", JSON.stringify(data.admin));

      router.push("/admin/dashboard");
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Backend server se connection nahi ho raha."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-gray-900 to-slate-800 px-4">
      <div className="glass w-full max-w-md rounded-3xl p-8 border border-white/10 shadow-2xl">

        <h1 className="text-4xl font-bold text-center text-white">
          Admin Login
        </h1>

        <p className="text-gray-300 text-center mt-3">
          Recharge Admin Panel 🚀
        </p>

        <form onSubmit={handleLogin} className="space-y-5 mt-8">

          <div>
            <label className="block text-white mb-2">
              Email
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter admin email"
              autoComplete="username"
              required
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-white outline-none"
            />
          </div>

          <div>
            <label className="block text-white mb-2">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              autoComplete="current-password"
              required
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-white outline-none"
            />
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-300 rounded-xl p-3 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full gradient-btn py-4 rounded-xl text-white font-semibold text-lg disabled:opacity-60"
          >
            {loading ? "Please wait..." : "Login"}
          </button>

        </form>
      </div>
    </main>
  );
}
