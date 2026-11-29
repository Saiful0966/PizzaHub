"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { X, RotateCcw, ShoppingBag } from "lucide-react";

const PENDING_STRIPE_ORDER_KEY = "pizzahub_pending_stripe_order";

export default function CheckoutCancelPage() {
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.removeItem(PENDING_STRIPE_ORDER_KEY);
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#f7f9f8] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl border border-gray-100 shadow-[0_10px_30px_rgba(15,23,42,0.06)] px-8 py-9 text-center">
        {/* Red Cancel Square Badge */}
        <div className="mx-auto mb-4 h-12 w-12 rounded-xl bg-gradient-to-b from-red-400 to-[#D92323] shadow-sm flex items-center justify-center text-white">
          <X className="h-7 w-7 stroke-[3]" />
        </div>

        <h1 className="text-[22px] font-bold text-gray-900 tracking-tight mb-1.5">
          Payment canceled
        </h1>

        <p className="text-sm text-gray-600 mb-6">
          No charges were made. Your cart items are still saved so you can try
          again anytime.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <Link
            href="/checkout"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#D92323] hover:bg-[#b81d1d] text-white text-xs font-semibold px-5 py-2.5 transition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Try Again</span>
          </Link>

          <Link
            href="/cart"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-lg border border-gray-300 hover:bg-gray-50 text-gray-700 text-xs font-semibold px-5 py-2.5 transition"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[#D92323]" />
            <span>Back to Cart</span>
          </Link>
        </div>
      </div>
    </div>
  );
}