"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "@/Components/Sidebar";
import { User, Mail, Phone, Save } from "lucide-react";

const API = "https://rechargeb.onrender.com/api";

export default function ProfilePage() {
  const [user, setUser] = useState(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);

      setUser(parsedUser);

      setForm({
        name: parsedUser.name || "",
        email: parsedUser.email || "",
        mobile: parsedUser.mobile || "",
      });
    }
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const updateProfile = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      alert("Name required hai");
      return;
    }

    if (form.mobile && form.mobile.length < 10) {
      alert("Mobile number valid nahi hai");
      return;
    }

    try {
      setLoading(true);

      const res = await axios.put(`${API}/user/update/${user._id}`, {
        name: form.name,
        mobile: form.mobile,
      });

      localStorage.setItem("user", JSON.stringify(res.data.user));

      setUser(res.data.user);

      setForm({
        name: res.data.user.name || "",
        email: res.data.user.email || "",
        mobile: res.data.user.mobile || "",
      });

      alert("Profile updated successfully");
    } catch (err) {
      alert(err.response?.data?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-slate-800">
      <Sidebar />

      <section className="flex-1 p-5 md:p-8">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-black text-white">
              My Profile
            </h1>

            <p className="mt-2 text-slate-400">
              Manage your account details and mobile number
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/10 p-6 shadow-2xl backdrop-blur md:p-8">
            <div className="mb-8 flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white">
                <User size={32} />
              </div>

              <div>
                <h2 className="text-2xl font-bold text-white">
                  {user?.name || "User"}
                </h2>

                <p className="text-slate-400">
                  {user?.email || "No email found"}
                </p>
              </div>
            </div>

            <form onSubmit={updateProfile} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-300">
                  Full Name
                </label>

                <div className="flex items-center rounded-2xl border border-white/10 bg-slate-900 px-4">
                  <User size={18} className="text-slate-400" />

                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Full Name"
                    className="w-full bg-transparent px-3 py-4 text-white outline-none placeholder:text-slate-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-300">
                  Email Address
                </label>

                <div className="flex items-center rounded-2xl border border-white/10 bg-slate-800 px-4">
                  <Mail size={18} className="text-slate-400" />

                  <input
                    name="email"
                    value={form.email}
                    readOnly
                    placeholder="Email Address"
                    className="w-full cursor-not-allowed bg-transparent px-3 py-4 text-slate-300 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-300">
                  Mobile Number
                </label>

                <div className="flex items-center rounded-2xl border border-white/10 bg-slate-900 px-4">
                  <Phone size={18} className="text-slate-400" />

                  <input
                    name="mobile"
                    value={form.mobile}
                    onChange={handleChange}
                    placeholder="Mobile Number"
                    className="w-full bg-transparent px-3 py-4 text-white outline-none placeholder:text-slate-500"
                  />
                </div>
              </div>

              <button
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 py-4 font-bold text-white transition hover:bg-blue-700 disabled:opacity-60"
              >
                <Save size={18} />
                {loading ? "Updating..." : "Update Profile"}
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}