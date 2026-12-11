
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Sidebar from "@/Components/Sidebar";

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://rechargeb.onrender.com/api";

export default function PaymentStatusPage() {
  const searchParams = useSearchParams();

  const [status, setStatus] = useState("Checking");
  const [message, setMessage] = useState(
    "Please wait. We are verifying your payment."
  );
  const [wallet, setWallet] = useState(null);
  const [checking, setChecking] = useState(false);

  const merchantOrderId = searchParams.get("merchantOrderId");

  const verifyPayment = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        window.location.href = "/login";
        return;
      }

      if (!merchantOrderId) {
        setStatus("Invalid");
        setMessage("Payment Order ID nahi mila.");
        return;
      }

      setChecking(true);

      const response = await fetch(
        `${API}/payment/wallet/status/${encodeURIComponent(
          merchantOrderId
        )}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/login";
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.message || "Payment verify nahi ho paya."
        );
      }

      if (data.status === "Success") {
        setStatus("Success");
        setMessage(data.message || "Payment successful. Wallet credited.");
        setWallet(Number(data.wallet || 0));

        const storedUser = localStorage.getItem("user");

        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);

          localStorage.setItem(
            "user",
            JSON.stringify({
              ...parsedUser,
              wallet: Number(data.wallet || 0),
            })
          );
        }
      } else if (data.status === "Failed") {
        setStatus("Failed");
        setMessage(data.message || "Payment failed.");
      } else if (data.status === "Pending") {
        setStatus("Pending");
        setMessage(
          data.message ||
            "Payment abhi pending hai. Thodi der baad dobara check karein."
        );
      } else {
        setStatus("Invalid");
        setMessage(data.message || "Unknown payment status.");
      }
    } catch (error) {
      console.error("Payment verification error:", error);
      setStatus("Error");
      setMessage(error.message || "Payment verification failed.");
    } finally {
      setChecking(false);
    }
  }, [merchantOrderId]);

  useEffect(() => {
    verifyPayment();
  }, [verifyPayment]);

  const statusColor =
    status === "Success"
      ? "text-green-400"
      : status === "Failed" || status === "Invalid" || status === "Error"
      ? "text-red-400"
      : "text-yellow-400";

  return (
    <main className="min-h-screen flex bg-gradient-to-br from-slate-900 via-gray-900 to-slate-800">
      <Sidebar />

      <section className="flex-1 min-w-0 p-5 md:p-8 flex items-center justify-center">
        <div className="w-full max-w-xl rounded-3xl bg-white/10 border border-white/10 shadow-2xl p-7 md:p-10 text-center">
          <div className="text-6xl mb-5">
            {status === "Success"
              ? "✓"
              : status === "Failed"
              ? "✕"
              : status === "Checking"
              ? "⌛"
              : status === "Pending"
              ? "⏳"
              : "!"}
          </div>

          <h1 className={`text-3xl md:text-4xl font-bold ${statusColor}`}>
            {status === "Checking"
              ? "Checking Payment"
              : status === "Success"
              ? "Payment Successful"
              : status === "Failed"
              ? "Payment Failed"
              : status === "Pending"
              ? "Payment Pending"
              : "Payment Verification"}
          </h1>

          <p className="text-gray-300 mt-4 leading-7">
            {message}
          </p>

          {merchantOrderId && (
            <div className="mt-6 rounded-xl bg-black/20 p-4 text-left">
              <p className="text-gray-400 text-sm">
                Merchant Order ID
              </p>

              <p className="text-white text-sm font-semibold break-all mt-1">
                {merchantOrderId}
              </p>
            </div>
          )}

          {status === "Success" && wallet !== null && (
            <div className="mt-6 rounded-2xl bg-green-500/10 border border-green-400/20 p-5">
              <p className="text-green-200">
                Updated Wallet Balance
              </p>

              <h2 className="text-4xl font-bold text-green-400 mt-2">
                ₹{wallet.toFixed(2)}
              </h2>
            </div>
          )}

          {status === "Pending" && (
            <p className="text-yellow-200 text-sm mt-5">
              Payment confirmation may take some time. Do not make another payment for the same order.
            </p>
          )}

          <div className="flex flex-col sm:flex-row gap-3 mt-8">
            {status !== "Success" && (
              <button
                type="button"
                onClick={verifyPayment}
                disabled={checking}
                className="flex-1 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-5 py-3 font-bold text-white"
              >
                {checking ? "Checking..." : "Check Again"}
              </button>
            )}

            <Link
              href="/wallet"
              className="flex-1 rounded-xl bg-white px-5 py-3 font-bold text-blue-700 hover:bg-blue-50"
            >
              Go to Wallet
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
