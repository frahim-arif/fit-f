
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import AdminSidebar from "../../../Components/AdminSidebar";
import {
  Plus,
  RefreshCw,
  Search,
  Edit,
  X,
  Percent,
  IndianRupee,
  Settings,
  CheckCircle,
  XCircle,
  Save,
  AlertCircle,
} from "lucide-react";

const API = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://rechargeb.onrender.com/api"
).replace(/\/$/, "");

const initialForm = {
  service: "Recharge",
  operator: "All",
  commissionType: "Percent",
  providerCommission: "",
  retailerCommission: "",
  ownerCommission: "",
  status: "Active",
};

const services = ["Recharge", "BBPS", "DMT", "Wallet"];
const operators = ["All", "Jio", "Airtel", "Vi", "BSNL"];

export default function CommissionPage() {
  const [commissions, setCommissions] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [search, setSearch] = useState("");
  const [serviceFilter, setServiceFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const getToken = () => {
    if (typeof window === "undefined") return "";

    return (
      localStorage.getItem("adminToken") ||
      localStorage.getItem("token") ||
      ""
    );
  };

  const getHeaders = () => ({
    Authorization: `Bearer ${getToken()}`,
  });

  const loadCommissions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      if (!token) {
        setError("Admin login required. Please login again.");
        return;
      }

      const res = await axios.get(`${API}/commission/all`, {
        headers: getHeaders(),
      });

      const list =
        res.data?.commissions ||
        res.data?.data?.commissions ||
        [];

      setCommissions(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Commission loading error:", err);

      setError(
        err.response?.data?.message ||
          "Commission rules load nahi ho paye."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCommissions();
  }, [loadCommissions]);

  const filteredCommissions = useMemo(() => {
    return commissions.filter((item) => {
      const matchesSearch =
        `${item.service || ""} ${item.operator || ""}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesService =
        serviceFilter === "All" ||
        item.service === serviceFilter;

      const matchesStatus =
        statusFilter === "All" ||
        item.status === statusFilter;

      return matchesSearch && matchesService && matchesStatus;
    });
  }, [commissions, search, serviceFilter, statusFilter]);

  const activeCount = commissions.filter(
    (item) => item.status === "Active"
  ).length;

  const inactiveCount = commissions.filter(
    (item) => item.status === "Inactive"
  ).length;

  const updateField = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(initialForm);
    setMessage("");
    setError("");
    setShowForm(true);
  };

  const openEditForm = (item) => {
    setEditingId(item._id);

    setForm({
      service: item.service || "Recharge",
      operator: item.operator || "All",
      commissionType: item.commissionType || "Percent",
      providerCommission: item.providerCommission ?? "",
      retailerCommission: item.retailerCommission ?? "",
      ownerCommission: item.ownerCommission ?? "",
      status: item.status || "Active",
    });

    setMessage("");
    setError("");
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingId(null);
    setForm(initialForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    const provider = Number(form.providerCommission);
    const retailer = Number(form.retailerCommission);
    const owner = Number(form.ownerCommission);

    if (
      form.providerCommission === "" ||
      form.retailerCommission === "" ||
      form.ownerCommission === ""
    ) {
      setError("Please sabhi commission amounts fill karein.");
      return;
    }

    if (
      !Number.isFinite(provider) ||
      !Number.isFinite(retailer) ||
      !Number.isFinite(owner) ||
      provider < 0 ||
      retailer < 0 ||
      owner < 0
    ) {
      setError("Commission values valid aur non-negative hone chahiye.");
      return;
    }

    if (
      form.commissionType === "Percent" &&
      (provider > 100 || retailer > 100 || owner > 100)
    ) {
      setError("Percentage commission 100 se zyada nahi ho sakta.");
      return;
    }

    if (retailer + owner > provider) {
      setError(
        "Retailer commission + Owner commission, Provider commission se zyada nahi ho sakta."
      );
      return;
    }

    const payload = {
      service: form.service,
      operator: form.operator,
      commissionType: form.commissionType,
      providerCommission: provider,
      retailerCommission: retailer,
      ownerCommission: owner,
      status: form.status,
    };

    try {
      setSaving(true);

      const token = getToken();

      if (!token) {
        throw new Error("Admin login required.");
      }

      const res = await axios.post(
        `${API}/commission/create`,
        payload,
        {
          headers: getHeaders(),
        }
      );

      if (res.data?.success === false) {
        throw new Error(
          res.data?.message || "Commission save nahi hua."
        );
      }

      setMessage(
        editingId
          ? "Commission rule successfully updated."
          : "Commission rule successfully saved."
      );

      setShowForm(false);
      setEditingId(null);
      setForm(initialForm);

      await loadCommissions();
    } catch (err) {
      console.error("Commission save error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Commission save nahi ho paya."
      );
    } finally {
      setSaving(false);
    }
  };

  const formatCommission = (value) => {
    const number = Number(value || 0);

    if (Number.isInteger(number)) return number;
    return number.toFixed(2);
  };

  return (
  <div className="min-h-screen bg-slate-50 lg:flex">
    <AdminSidebar />

    <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* HEADER */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-blue-600">
              <Settings size={16} />
              RechargeF Admin
            </div>

            <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
              Commission Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage provider, retailer and owner commissions.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={loadCommissions}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              onClick={openAddForm}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
            >
              <Plus size={18} />
              Add Commission
            </button>
          </div>
        </div>

        {/* ALERTS */}
        {message && (
          <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
            <CheckCircle size={18} />
            {message}
          </div>
        )}

        {error && !showForm && (
          <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {/* STAT CARDS */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Total Rules
              </p>
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <Settings size={21} />
              </div>
            </div>
            <h2 className="mt-3 text-3xl font-bold text-slate-900">
              {commissions.length}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              All commission rules
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Active Rules
              </p>
              <div className="rounded-xl bg-green-50 p-3 text-green-600">
                <CheckCircle size={21} />
              </div>
            </div>
            <h2 className="mt-3 text-3xl font-bold text-green-600">
              {activeCount}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Currently active
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Inactive Rules
              </p>
              <div className="rounded-xl bg-red-50 p-3 text-red-600">
                <XCircle size={21} />
              </div>
            </div>
            <h2 className="mt-3 text-3xl font-bold text-red-600">
              {inactiveCount}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Currently inactive
            </p>
          </div>
        </div>

        {/* COMMISSION FORM */}
        {showForm && (
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingId ? "Edit Commission Rule" : "Add Commission Rule"}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Enter commission details below.
                </p>
              </div>

              <button
                onClick={closeForm}
                disabled={saving}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5">

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                {/* SERVICE */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Service
                  </label>
                  <select
                    value={form.service}
                    onChange={(e) => updateField("service", e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                  >
                    {services.map((service) => (
                      <option key={service} value={service}>
                        {service}
                      </option>
                    ))}
                  </select>
                </div>

                {/* OPERATOR */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Operator
                  </label>
                  <select
                    value={form.operator}
                    onChange={(e) => updateField("operator", e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                  >
                    {operators.map((operator) => (
                      <option key={operator} value={operator}>
                        {operator}
                      </option>
                    ))}
                  </select>
                </div>

                {/* TYPE */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Commission Type
                  </label>
                  <select
                    value={form.commissionType}
                    onChange={(e) =>
                      updateField("commissionType", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                  >
                    <option value="Percent">Percentage (%)</option>
                    <option value="Flat">Flat (₹)</option>
                  </select>
                </div>

                {/* PROVIDER */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Provider Commission
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      value={form.providerCommission}
                      onChange={(e) =>
                        updateField("providerCommission", e.target.value)
                      }
                      placeholder="Example: 3"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 text-sm outline-none focus:border-blue-500"
                    />
                    <span className="absolute right-4 top-3 text-sm font-semibold text-slate-400">
                      {form.commissionType === "Percent" ? "%" : "₹"}
                    </span>
                  </div>
                </div>

                {/* RETAILER */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Retailer Commission
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      value={form.retailerCommission}
                      onChange={(e) =>
                        updateField("retailerCommission", e.target.value)
                      }
                      placeholder="Example: 1"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 text-sm outline-none focus:border-blue-500"
                    />
                    <span className="absolute right-4 top-3 text-sm font-semibold text-slate-400">
                      {form.commissionType === "Percent" ? "%" : "₹"}
                    </span>
                  </div>
                </div>

                {/* OWNER */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Owner Commission
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      value={form.ownerCommission}
                      onChange={(e) =>
                        updateField("ownerCommission", e.target.value)
                      }
                      placeholder="Example: 2"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 text-sm outline-none focus:border-blue-500"
                    />
                    <span className="absolute right-4 top-3 text-sm font-semibold text-slate-400">
                      {form.commissionType === "Percent" ? "%" : "₹"}
                    </span>
                  </div>
                </div>

                {/* STATUS */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => updateField("status", e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800">
                <p className="font-semibold">Commission validation</p>
                <p className="mt-1">
                  Retailer commission + Owner commission must not exceed
                  Provider commission.
                </p>
              </div>

              <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving ? (
                    <RefreshCw size={17} className="animate-spin" />
                  ) : (
                    <Save size={17} />
                  )}
                  {saving ? "Saving..." : "Save Commission"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* FILTERS */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">

            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-3.5 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search service or operator..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <select
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="All">All Services</option>
              {services.map((service) => (
                <option key={service} value={service}>
                  {service}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div>
              <h2 className="font-bold text-slate-900">
                Commission Rules
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {filteredCommissions.length} rules found
              </p>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-3 p-12 text-sm text-slate-500">
              <RefreshCw size={20} className="animate-spin" />
              Loading commission rules...
            </div>
          ) : filteredCommissions.length === 0 ? (
            <div className="p-12 text-center">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <Percent size={25} />
              </div>
              <h3 className="font-semibold text-slate-800">
                No Commission Rules Found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Add a commission rule to get started.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Service / Operator</th>
                    <th className="px-5 py-4">Type</th>
                    <th className="px-5 py-4">Provider</th>
                    <th className="px-5 py-4">Retailer</th>
                    <th className="px-5 py-4">Owner</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredCommissions.map((item) => (
                    <tr
                      key={item._id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {item.service}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {item.operator}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
                          {item.commissionType === "Percent"
                            ? "Percentage"
                            : "Flat"}
                        </span>
                      </td>

                      <td className="px-5 py-4 font-semibold text-slate-700">
                        {formatCommission(item.providerCommission)}
                        {item.commissionType === "Percent" ? "%" : " ₹"}
                      </td>

                      <td className="px-5 py-4 font-semibold text-green-700">
                        {formatCommission(item.retailerCommission)}
                        {item.commissionType === "Percent" ? "%" : " ₹"}
                      </td>

                      <td className="px-5 py-4 font-semibold text-blue-700">
                        {formatCommission(item.ownerCommission)}
                        {item.commissionType === "Percent" ? "%" : " ₹"}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                            item.status === "Active"
                              ? "bg-green-50 text-green-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              item.status === "Active"
                                ? "bg-green-500"
                                : "bg-red-500"
                            }`}
                          />
                          {item.status}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => openEditForm(item)}
                          className="inline-flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                        >
                          <Edit size={14} />
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </main>
    </div>
  );
}
