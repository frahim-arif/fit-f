
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const response = await api.post("/admin/login", {
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      const { token, admin } = response.data;

      if (!token || !admin || admin.role !== "admin") {
        throw new Error("Invalid admin login response");
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(admin));

      alert("FITPE Admin Login Successful!");

      router.replace("/admin/dashboard");

    } catch (error) {
      alert(
        error.response?.data?.message ||
        error.message ||
        "Admin Login Failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-slate-900 via-gray-900 to-slate-800">

      <div className="w-full max-w-md glass rounded-3xl p-8 border border-white/10 shadow-2xl">

        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-3xl bg-blue-600 flex items-center justify-center text-3xl font-bold text-white shadow-lg">
            F
          </div>
        </div>

        <h1 className="text-4xl font-bold text-center text-white">
          FITPE Admin
        </h1>

        <p className="text-center text-gray-400 mt-3">
          Welcome to FITPE Recharge Admin Panel
        </p>

        <form onSubmit={handleSubmit} className="mt-10 space-y-6">

          <div>
            <label className="block text-gray-300 mb-3 font-medium">
              Admin Email Address
            </label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="admin@fitperecharge.in"
              autoComplete="username"
              className="w-full bg-white/10 border border-white/10 rounded-2xl px-5 py-4 text-white placeholder-gray-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 transition"
              required
            />
          </div>

          <div>
            <label className="block text-gray-300 mb-3 font-medium">
              Admin Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter admin password"
                autoComplete="current-password"
                className="w-full bg-white/10 border border-white/10 rounded-2xl px-5 py-4 pr-16 text-white placeholder-gray-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 transition"
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-blue-400 text-sm"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full gradient-btn py-4 rounded-2xl text-lg font-bold text-white shadow-lg disabled:opacity-50"
          >
            {loading ? "Please wait..." : "Admin Login"}
          </button>

        </form>

        <div className="text-center mt-8">
          <p className="text-gray-500 text-sm">
            Secure Admin Access
          </p>

          <p className="text-gray-600 text-xs mt-3">
            © {new Date().getFullYear()} FITPE Recharge
          </p>
        </div>

      </div>
    </main>
  );
}
