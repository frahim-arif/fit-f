
"use client";

import { useEffect, useState, useCallback } from "react";
import Sidebar from "@/Components/Sidebar";

const API = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://rechargeb.onrender.com/api"
).replace(/\/+$/, "");

const RAZORPAY_SCRIPT =
  "https://checkout.razorpay.com/v1/checkout.js";

// Load Razorpay Checkout script
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const existingScript = document.querySelector(
      `script[src="${RAZORPAY_SCRIPT}"]`
    );

    if (existingScript) {
      existingScript.addEventListener("load", () => resolve(true), {
        once: true,
      });

      existingScript.addEventListener("error", () => resolve(false), {
        once: true,
      });

      return;
    }

    const script = document.createElement("script");
    script.src = RAZORPAY_SCRIPT;
    script.async = true;

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

export default function WalletPage() {
  const [user, setUser] = useState(null);
  const [balance, setBalance] = useState(0);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [amount, setAmount] = useState("");
  const [addingMoney, setAddingMoney] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [paymentMessage, setPaymentMessage] = useState("");

  const getUserId = (currentUser) =>
    currentUser?._id || currentUser?.id || null;

  const getToken = () => localStorage.getItem("token");

  // Fetch wallet balance and history
  const fetchWalletData = useCallback(async (userId) => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      if (!token) {
        window.location.href = "/login";
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [balanceRes, historyRes] = await Promise.all([
        fetch(`${API}/wallet/balance`, { headers }),
        fetch(`${API}/wallet/history/${userId}`, { headers }),
      ]);

      const balanceData = await balanceRes.json();
      const historyData = await historyRes.json();

      if (balanceRes.status === 401 || historyRes.status === 401) {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        window.location.href = "/login";
        return;
      }

      if (!balanceRes.ok || !balanceData.success) {
        throw new Error(
          balanceData.message || "Wallet balance load nahi hua"
        );
      }

      if (!historyRes.ok || !historyData.success) {
        throw new Error(
          historyData.message || "Wallet history load nahi hui"
        );
      }

      const currentBalance = Number(balanceData.wallet || 0);

      setBalance(currentBalance);
      setHistory(historyData.history || []);

      setUser((previousUser) => {
        if (!previousUser) return previousUser;

        const updatedUser = {
          ...previousUser,
          wallet: currentBalance,
        };

        localStorage.setItem("user", JSON.stringify(updatedUser));

        return updatedUser;
      });
    } catch (err) {
      console.error("Wallet loading error:", err);
      setError(err.message || "Wallet data load nahi hua");
    } finally {
      setLoading(false);
    }
  }, []);

  // Load user details
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");

      if (!storedUser || !getToken()) {
        window.location.href = "/login";
        return;
      }

      const parsedUser = JSON.parse(storedUser);
      const userId = getUserId(parsedUser);

      if (!userId) {
        window.location.href = "/login";
        return;
      }

      setUser(parsedUser);
      fetchWalletData(userId);
    } catch (err) {
      console.error("User loading error:", err);
      window.location.href = "/login";
    }
  }, [fetchWalletData]);

  // Verify payment with backend
  const verifyPayment = async (merchantOrderId, paymentResponse) => {
    const token = getToken();

    if (!token) {
      window.location.href = "/login";
      return false;
    }

    const response = await fetch(
      `${API}/payment/wallet/status/${encodeURIComponent(
        merchantOrderId
      )}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          razorpay_order_id: paymentResponse.razorpay_order_id,
          razorpay_payment_id: paymentResponse.razorpay_payment_id,
          razorpay_signature: paymentResponse.razorpay_signature,
        }),
      }
    );

    const data = await response.json();

    if (response.status === 401) {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      window.location.href = "/login";
      return false;
    }

    if (!response.ok || !data.success || data.status !== "Success") {
      if (data.status === "Pending") {
        throw new Error(
          "Payment confirmation pending hai. Thodi der baad wallet refresh karein."
        );
      }

      throw new Error(
        data.message || "Payment verification failed."
      );
    }

    setPaymentMessage("Payment successful! Wallet credited.");

    const userId = getUserId(user);

    if (userId) {
      await fetchWalletData(userId);
    }

    return true;
  };

  // RAZORPAY ADD MONEY
  const handleAddMoney = async (e) => {
    e.preventDefault();

    try {
      setPaymentError("");
      setPaymentMessage("");

      const numericAmount = Number(amount);

      if (
        !Number.isFinite(numericAmount) ||
        numericAmount < 1 ||
        numericAmount > 100000 ||
        !/^\d+(\.\d{1,2})?$/.test(amount.trim())
      ) {
        setPaymentError(
          "Amount ₹1 se ₹1,00,000 ke beech hona chahiye."
        );
        return;
      }

      const token = getToken();

      if (!token) {
        window.location.href = "/login";
        return;
      }

      setAddingMoney(true);

      // Load Razorpay Checkout
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded || !window.Razorpay) {
        throw new Error(
          "Razorpay checkout load nahi hua. Internet connection check karein."
        );
      }

      // Create order on backend
      const response = await fetch(
        `${API}/payment/wallet/create-order`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            amount: numericAmount,
          }),
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        window.location.href = "/login";
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Payment order create nahi hua."
        );
      }

      if (
        !data.keyId ||
        !data.razorpayOrderId ||
        !data.merchantOrderId ||
        !data.amount
      ) {
        throw new Error(
          "Razorpay order details incomplete hain."
        );
      }

      // Razorpay Checkout options
      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency || "INR",
        name: "Recharge F",
        description: "Wallet Add Money",
        order_id: data.razorpayOrderId,

        prefill: {
          name: user?.name || "",
          email: user?.email || "",
          contact: user?.mobile || "",
        },

        notes: {
          merchantOrderId: data.merchantOrderId,
        },

        theme: {
          color: "#2563eb",
        },

        handler: async function (paymentResponse) {
          try {
            setPaymentError("");
            setPaymentMessage("");

            const verified = await verifyPayment(
              data.merchantOrderId,
              paymentResponse
            );

            if (verified) {
              setAmount("");
            }
          } catch (err) {
            console.error("Payment verification error:", err);

            setPaymentError(
              err.message ||
                "Payment verification nahi ho paya. Wallet refresh karke status check karein."
            );
          } finally {
            setAddingMoney(false);
          }
        },

        modal: {
          ondismiss: function () {
            setAddingMoney(false);
            setPaymentMessage(
              "Payment window close kar di gayi. Agar payment kiya hai to wallet refresh karke status check karein."
            );
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", function (failureResponse) {
        console.error(
          "Razorpay payment failed:",
          failureResponse.error
        );

        setPaymentError(
          failureResponse.error?.description ||
            "Payment failed. Dobara try karein."
        );

        setAddingMoney(false);
      });

      razorpay.open();
    } catch (err) {
      console.error("Razorpay payment error:", err);

      setPaymentError(
        err.message || "Payment start nahi ho paya."
      );

      setAddingMoney(false);
    }
  };

  const totalCredit = history
    .filter((item) =>
      ["Credit", "Refund", "Commission"].includes(item.type)
    )
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const totalDebit = history
    .filter((item) => item.type === "Debit")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  return (
    <main className="min-h-screen flex bg-gradient-to-br from-slate-900 via-gray-900 to-slate-800">
      <Sidebar />

      <section className="flex-1 min-w-0 p-5 md:p-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-white">
            Wallet
          </h1>

          <p className="text-gray-300 mt-2">
            Manage your wallet balance and transaction history
          </p>
        </div>

        {/* Wallet Balance */}
        <div className="rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-6 md:p-8 shadow-2xl max-w-xl border border-white/10">
          <p className="text-lg text-blue-100">
            Available Balance
          </p>

          <h1 className="text-5xl md:text-6xl font-bold mt-4">
            ₹{balance.toFixed(2)}
          </h1>

          {/* Add Money Form */}
          <form onSubmit={handleAddMoney} className="mt-8">
            <label className="block text-sm font-semibold text-blue-100 mb-2">
              Enter Amount (₹)
            </label>

            <input
              type="number"
              min="1"
              max="100000"
              step="0.01"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setPaymentError("");
                setPaymentMessage("");
              }}
              placeholder="Enter amount"
              required
              disabled={addingMoney}
              className="w-full rounded-xl bg-white px-4 py-3 text-gray-900 font-semibold outline-none focus:ring-4 focus:ring-blue-300 disabled:opacity-60"
            />

            <button
              type="submit"
              disabled={addingMoney || !amount}
              className="mt-4 w-full rounded-xl bg-white px-6 py-3 font-bold text-blue-700 hover:bg-blue-50 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {addingMoney
                ? "Processing Payment..."
                : "Add Money via Razorpay"}
            </button>

            {paymentError && (
              <div className="mt-4 rounded-xl bg-red-500/20 border border-red-300/30 p-3 text-sm text-white">
                {paymentError}
              </div>
            )}

            {paymentMessage && (
              <div className="mt-4 rounded-xl bg-green-500/20 border border-green-300/30 p-3 text-sm text-white">
                {paymentMessage}
              </div>
            )}

            <p className="mt-3 text-xs text-blue-100">
              Minimum ₹1 | Maximum ₹1,00,000
            </p>

            <p className="mt-1 text-xs text-blue-100">
              Secure payment powered by Razorpay
            </p>
          </form>
        </div>

        {/* Credit and Debit Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8 max-w-4xl">
          <div className="rounded-3xl bg-white/10 p-6 border border-white/10">
            <p className="text-gray-300 text-lg">
              Total Credit
            </p>

            <h2 className="text-4xl font-bold text-green-400 mt-4">
              ₹{totalCredit.toFixed(2)}
            </h2>
          </div>

          <div className="rounded-3xl bg-white/10 p-6 border border-white/10">
            <p className="text-gray-300 text-lg">
              Total Debit
            </p>

            <h2 className="text-4xl font-bold text-red-400 mt-4">
              ₹{totalDebit.toFixed(2)}
            </h2>
          </div>
        </div>

        {/* Wallet History */}
        <div className="mt-12">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <h2 className="text-3xl font-bold text-white">
              Wallet History
            </h2>

            <button
              type="button"
              onClick={() => {
                const userId = getUserId(user);
                if (userId) fetchWalletData(userId);
              }}
              disabled={loading}
              className="rounded-xl bg-blue-600 px-4 py-2 text-white font-semibold hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>

          {error && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-4 text-red-300 mb-4">
              {error}
            </div>
          )}

          <div className="space-y-4 max-w-4xl">
            {loading && (
              <p className="text-gray-300">
                Loading wallet data...
              </p>
            )}

            {!loading && !error && history.length === 0 && (
              <div className="rounded-2xl bg-white/10 p-5 border border-white/10 text-gray-300">
                No wallet history found
              </div>
            )}

            {!loading &&
              history.map((item) => {
                const isCredit = [
                  "Credit",
                  "Refund",
                  "Commission",
                ].includes(item.type);

                return (
                  <div
                    key={item._id}
                    className="rounded-2xl bg-white/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-white/10 hover:bg-white/15 transition"
                  >
                    <div className="min-w-0">
                      <h3 className="font-semibold text-white text-lg">
                        {item.service} - {item.type}
                      </h3>

                      <p className="text-gray-400 text-sm mt-1">
                        {item.remark || "Wallet transaction"}
                      </p>

                      <p className="text-gray-500 text-xs mt-1">
                        {new Date(item.createdAt).toLocaleString("en-IN")}
                      </p>
                    </div>

                    <h2
                      className={`font-bold text-2xl whitespace-nowrap ${
                        isCredit
                          ? "text-green-400"
                          : "text-red-400"
                      }`}
                    >
                      {isCredit ? "+" : "-"} ₹
                      {Number(item.amount || 0).toFixed(2)}
                    </h2>
                  </div>
                );
              })}
          </div>
        </div>
      </section>
    </main>
  );
}
