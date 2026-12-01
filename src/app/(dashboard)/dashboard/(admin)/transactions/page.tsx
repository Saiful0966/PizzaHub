
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Check,
  Clock,
  CreditCard,
  Eye,
  Mail,
  ShieldCheck,
  User,
  Wallet,
  X,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { fetchWithJwt, getApiBaseUrl } from "@/lib/jwt-auth";

type TxStatus = "Pending" | "Approved" | "Rejected";

interface TransactionItem {
  _id: string;
  vendorName?: string;
  vendorEmail?: string;
  vendorAvatar?: string;
  planName?: string;
  planId?: string;
  itemLimitText?: string;
  amount?: number;
  paymentMethod?: string;
  transactionId?: string;
  requestedAt?: string;
  createdAt?: string;
  status?: string;
}

const normalizeTxStatus = (status?: string): TxStatus => {
  const s = String(status || "Pending")
    .trim()
    .toLowerCase();
  if (s === "approved" || s === "paid" || s === "completed") return "Approved";
  if (s === "rejected" || s === "failed" || s === "canceled") return "Rejected";
  return "Pending";
};

const formatDateTime = (rawDate?: string) => {
  if (!rawDate) return "Nov 26, 2026\n08:30 PM";
  const d = new Date(rawDate);
  if (Number.isNaN(d.getTime())) return String(rawDate);

  const datePart = d.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
  const timePart = d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${datePart}\n${timePart}`;
};

export default function AdminTransactionsPage() {
 //  Get the email of the currently logged-in admin.
  const { data: session } = authClient.useSession();
  const adminEmail = session?.user?.email || "";

  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<TxStatus>("Pending");
  const [selectedTx, setSelectedTx] = useState<TransactionItem | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const loadTransactions = useCallback(async () => {
    const apiUrl = getApiBaseUrl();
    if (!apiUrl) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      // GET /transactions is secured with the verifyToken middleware.

      const res = await fetchWithJwt(
        `${apiUrl}/transactions`,
        { cache: "no-store" },
        adminEmail
      );
      if (!res.ok) {
        throw new Error("Failed to fetch transactions");
      }
      const data = await res.json();
      setTransactions(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Transactions fetch error:", err);
      toast.error("Failed to load transactions");
    } finally {
      setLoading(false);
    }
  }, [adminEmail]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      if (active) {
        void loadTransactions();
      }
    }, 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [loadTransactions]);

  const counts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let rejected = 0;

    transactions.forEach((tx) => {
      const st = normalizeTxStatus(tx.status);
      if (st === "Approved") approved += 1;
      else if (st === "Rejected") rejected += 1;
      else pending += 1;
    });

    return { pending, approved, rejected };
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter(
      (tx) => normalizeTxStatus(tx.status) === activeTab
    );
  }, [transactions, activeTab]);

  const handleDecision = async (
    tx: TransactionItem,
    nextStatus: "Approved" | "Rejected"
  ) => {
    const apiUrl = getApiBaseUrl();
    if (!apiUrl || !tx._id) return;

    try {
      setActionLoadingId(tx._id);
      //  PATCH /transactions/:id/status verify Token & verifyAdmin 
      
      const res = await fetchWithJwt(
        `${apiUrl}/transactions/${encodeURIComponent(tx._id)}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status: nextStatus,
            vendorEmail: tx.vendorEmail,
            planId: tx.planId || tx.planName,
          }),
        },
        adminEmail
      );

      const data = await res.json().catch(() => ({}));
      if (!res.ok || data?.success === false) {
        throw new Error(data?.message || "Failed to update transaction");
      }

      setTransactions((prev) =>
        prev.map((item) =>
          item._id === tx._id ? { ...item, status: nextStatus } : item
        )
      );

      if (selectedTx?._id === tx._id) {
        setSelectedTx((prev) => (prev ? { ...prev, status: nextStatus } : null));
      }

      toast.success(
        nextStatus === "Approved"
          ? "Transaction approved & vendor plan activated!"
          : "Transaction rejected"
      );
      setSelectedTx(null);
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update transaction"
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  const renderStatusPill = (status?: string) => {
    const st = normalizeTxStatus(status);
    if (st === "Approved") {
      return (
        <span className="inline-flex items-center justify-center rounded-md bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200">
          Approved
        </span>
      );
    }
    if (st === "Rejected") {
      return (
        <span className="inline-flex items-center justify-center rounded-md bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700 border border-rose-200">
          Rejected
        </span>
      );
    }
    return (
      <span className="inline-flex items-center justify-center rounded-md bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 border border-amber-200">
        Pending
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-rose-100/80 bg-gradient-to-r from-[#FFF5F2] via-[#FFF9F6] to-[#FFECE5] p-6 shadow-2xs flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 shrink-0">
            <Wallet className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
              Transactions
            </h1>
            <p className="text-sm text-gray-600 mt-0.5">
              Manage vendor subscription requests and payments.
            </p>
          </div>
        </div>

        <img
          src="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&auto=format&fit=crop&q=80"
          alt="PizzaHub"
          className="hidden sm:block h-20 w-44 rounded-xl object-cover border border-white shadow-2xs shrink-0"
        />
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => setActiveTab("Pending")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
            activeTab === "Pending"
              ? "bg-[#D91B24] text-white shadow-2xs"
              : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50"
          }`}
        >
          <Clock className="h-4 w-4" />
          <span>Pending Approval ({counts.pending})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("Approved")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
            activeTab === "Approved"
              ? "bg-emerald-600 text-white shadow-2xs"
              : "bg-white text-emerald-700 border border-gray-200 hover:bg-emerald-50/40"
          }`}
        >
          <Check className="h-4 w-4" />
          <span>Approved ({counts.approved})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("Rejected")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
            activeTab === "Rejected"
              ? "bg-rose-600 text-white shadow-2xs"
              : "bg-white text-rose-700 border border-gray-200 hover:bg-rose-50/40"
          }`}
        >
          <XCircle className="h-4 w-4" />
          <span>Rejected ({counts.rejected})</span>
        </button>
      </div>

      {/* Transactions Table Card */}
      <div className="rounded-2xl border border-gray-200/80 bg-white shadow-2xs overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-sm text-gray-500">
            Loading transactions...
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="py-12 text-center text-sm text-gray-500">
            No {activeTab.toLowerCase()} transactions found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/70 text-xs font-bold text-gray-600">
                  <th className="py-3.5 px-4">#</th>
                  <th className="py-3.5 px-4">Vendor</th>
                  <th className="py-3.5 px-4">Plan</th>
                  <th className="py-3.5 px-4">Amount</th>
                  <th className="py-3.5 px-4">Payment Method</th>
                  <th className="py-3.5 px-4">Requested On</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filteredTransactions.map((tx, index) => {
                  const vendorName = tx.vendorName || "Emon Hasan";
                  const vendorEmail = tx.vendorEmail || "eh405080@gmail.com";
                  const planLabel = tx.planName || "Premium Plan";
                  const limitLabel =
                    tx.itemLimitText ||
                    (planLabel.toLowerCase().includes("business")
                      ? "(Unlimited Items)"
                      : "(15 Items)");

                  return (
                    <tr
                      key={tx._id}
                      className="hover:bg-rose-50/20 transition align-middle"
                    >
                      <td className="py-4 px-4 font-semibold text-gray-700">
                        {index + 1}
                      </td>

                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3 min-w-[180px]">
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-100 text-xs font-extrabold text-amber-800 shrink-0">
                            {vendorName.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-gray-900 truncate">
                              {vendorName}
                            </p>
                            <p className="text-xs text-gray-500 truncate">
                              {vendorEmail}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <div className="inline-flex flex-col rounded-lg bg-rose-50 border border-rose-100 px-2.5 py-1">
                          <span className="text-xs font-bold text-[#D91B24]">
                            {planLabel}
                          </span>
                          <span className="text-[11px] text-rose-600/80">
                            {limitLabel}
                          </span>
                        </div>
                      </td>

                      <td className="py-4 px-4 font-extrabold text-gray-900 whitespace-nowrap">
                        ${Number(tx.amount || 19).toFixed(2)}
                      </td>

                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-extrabold text-indigo-600">
                          <CreditCard className="h-3.5 w-3.5" />
                          <span>{tx.paymentMethod || "stripe"}</span>
                        </span>
                      </td>

                      <td className="py-4 px-4 text-xs text-gray-600 whitespace-pre-line leading-relaxed">
                        {formatDateTime(tx.requestedAt || tx.createdAt)}
                      </td>

                      <td className="py-4 px-4 whitespace-nowrap">
                        {renderStatusPill(tx.status)}
                      </td>

                      <td className="py-4 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedTx(tx)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-bold text-gray-800 hover:bg-gray-50 transition cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>View Details</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Transaction Details Modal */}
      {selectedTx && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
          onClick={() => setSelectedTx(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-gray-100 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3.5">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-[#D91B24]">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <h2 className="text-lg font-extrabold text-gray-900">
                  Transaction Details
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setSelectedTx(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-start">
              <div className="flex h-28 w-full items-center justify-center rounded-2xl bg-gradient-to-br from-amber-50 to-rose-50 border border-rose-100/70 text-4xl">
                🍕
              </div>

              <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-2">
                  <p className="font-bold text-gray-900">Vendor Information</p>
                  <p className="flex items-center gap-1.5 text-gray-700 font-semibold">
                    <User className="h-3.5 w-3.5 text-gray-400" />
                    <span>{selectedTx.vendorName || "Emon Hasan"}</span>
                  </p>
                  <p className="flex items-center gap-1.5 text-gray-500 break-all">
                    <Mail className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                    <span>{selectedTx.vendorEmail || "eh405080@gmail.com"}</span>
                  </p>

                  <div className="pt-1">
                    <p className="text-gray-500 mb-1">Subscription Plan</p>
                    <span className="inline-block rounded-md bg-rose-50 border border-rose-100 px-2.5 py-1 text-xs font-bold text-[#D91B24]">
                      {selectedTx.planName || "Premium Plan"}
                    </span>
                  </div>

                  <div className="pt-1">
                    <p className="text-gray-500">Amount</p>
                    <p className="text-lg font-extrabold text-[#D91B24]">
                      ${Number(selectedTx.amount || 19).toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <p className="font-bold text-gray-900">Payment Details</p>

                  <div>
                    <p className="text-gray-500 mb-0.5">Payment Method</p>
                    <span className="inline-flex items-center gap-1 rounded bg-indigo-50 px-2 py-0.5 font-extrabold text-indigo-600">
                      {selectedTx.paymentMethod || "stripe"}
                    </span>
                  </div>

                  <div>
                    <p className="text-gray-500">Transaction ID</p>
                    <p className="font-mono text-[11px] font-semibold text-gray-800 break-all">
                      {selectedTx.transactionId || selectedTx._id}
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-500">Requested On</p>
                    <p className="font-semibold text-gray-800">
                      {formatDateTime(
                        selectedTx.requestedAt || selectedTx.createdAt
                      ).replace("\n", " ")}
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-500 mb-1">Status</p>
                    {renderStatusPill(selectedTx.status)}
                    {normalizeTxStatus(selectedTx.status) === "Pending" && (
                      <p className="text-[11px] text-gray-400 mt-1">
                        Waiting for admin approval
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50 transition cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={actionLoadingId === selectedTx._id}
                onClick={() => handleDecision(selectedTx, "Approved")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-bold text-white transition cursor-pointer disabled:opacity-60"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Approve</span>
              </button>

              <button
                type="button"
                disabled={actionLoadingId === selectedTx._id}
                onClick={() => handleDecision(selectedTx, "Rejected")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 px-4 py-2 text-xs font-bold text-white transition cursor-pointer disabled:opacity-60"
              >
                <X className="h-3.5 w-3.5" />
                <span>Reject</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}