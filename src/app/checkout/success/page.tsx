// "use client";

// import React, { Suspense, useEffect, useState } from "react";
// import Link from "next/link";
// import { useSearchParams } from "next/navigation";
// import { Check, ArrowRight } from "lucide-react";

// const CART_STORAGE_KEY = "pizzahub_cart";
// const PENDING_STRIPE_ORDER_KEY = "pizzahub_pending_stripe_order";

// interface PendingOrderSnapshot {
//   items?: { name?: string; quantity?: number }[];
//   totalAmount?: number;
// }

// export default function PaymentSuccessPage() {
//   return (
//     <Suspense
//       fallback={
//         <div className="min-h-screen bg-[#f7f9f8] flex items-center justify-center p-4">
//           <div className="bg-white rounded-2xl border border-gray-100 px-8 py-10 shadow-sm text-sm text-gray-500">
//             Verifying your payment...
//           </div>
//         </div>
//       }
//     >
//       <PaymentSuccessCard />
//     </Suspense>
//   );
// }

// function PaymentSuccessCard() {
//   const searchParams = useSearchParams();
//   const sessionId = searchParams.get("session_id") || "";

//   const [status, setStatus] = useState<"verifying" | "paid" | "error">(
//     "verifying"
//   );
//   const [paidAmount, setPaidAmount] = useState<number>(0);
//   const [summaryLabel, setSummaryLabel] = useState<string>("PizzaHub order");
//   const [transactionId, setTransactionId] = useState<string>(sessionId);
//   const [errorMsg, setErrorMsg] = useState<string>("");

//   const effectiveStatus = !sessionId ? "error" : status;
//   const effectiveErrorMsg = !sessionId
//     ? "Missing Stripe session ID."
//     : errorMsg;

//   useEffect(() => {
//     if (!sessionId) return;

//     const rawPending =
//       typeof window !== "undefined"
//         ? localStorage.getItem(PENDING_STRIPE_ORDER_KEY)
//         : null;

//     let parsedOrder: PendingOrderSnapshot | null = null;
//     if (rawPending) {
//       try {
//         parsedOrder = JSON.parse(rawPending);
//       } catch {
//         parsedOrder = null;
//       }
//     }

//     const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

//     (async () => {
//       if (typeof parsedOrder?.totalAmount === "number") {
//         setPaidAmount(parsedOrder.totalAmount);
//       }
//       const firstItem = parsedOrder?.items?.[0]?.name;
//       if (firstItem) {
//         setSummaryLabel(firstItem);
//       }

//       try {
//         const res = await fetch(`${apiUrl}/verify-order-payment`, {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({
//             sessionId,
//             orderData: parsedOrder || {},
//           }),
//         });

//         const data = await res.json().catch(() => ({}));
//         if (!res.ok || data?.success === false) {
//           throw new Error(data?.message || "Payment verification failed");
//         }

//         if (typeof data?.paidAmount === "number" && data.paidAmount > 0) {
//           setPaidAmount(data.paidAmount);
//         }
//         if (data?.transactionId) {
//           setTransactionId(String(data.transactionId));
//         }

//         if (typeof window !== "undefined") {
//           localStorage.removeItem(PENDING_STRIPE_ORDER_KEY);
//           localStorage.setItem(CART_STORAGE_KEY, JSON.stringify([]));
//           window.dispatchEvent(new Event("cart-updated"));
//         }

//         setStatus("paid");
//       } catch (err: unknown) {
//         setStatus("error");
//         setErrorMsg(
//           err instanceof Error ? err.message : "Could not verify payment"
//         );
//       }
//     })();
//   }, [sessionId]);

//   return (
//     <div className="min-h-screen bg-[#f7f9f8] flex items-center justify-center px-4 py-12">
//       <div className="w-full max-w-md bg-white rounded-2xl border border-gray-100 shadow-[0_10px_30px_rgba(15,23,42,0.06)] px-8 py-9 text-center">
//         {effectiveStatus === "verifying" && (
//           <div className="py-4">
//             <div className="mx-auto mb-4 h-11 w-11 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center animate-pulse">
//               <Check className="h-6 w-6 text-emerald-600 stroke-[2.5]" />
//             </div>
//             <h1 className="text-xl font-bold text-gray-900 mb-1">
//               Confirming payment...
//             </h1>
//             <p className="text-xs text-gray-500">
//               Please wait while we verify your Stripe transaction.
//             </p>
//           </div>
//         )}

//         {effectiveStatus === "paid" && (
//           <>
//             <div className="mx-auto mb-4 h-12 w-12 rounded-xl bg-gradient-to-b from-emerald-400 to-emerald-600 shadow-sm flex items-center justify-center text-white">
//               <Check className="h-7 w-7 stroke-[3]" />
//             </div>

//             <h1 className="text-[22px] font-bold text-gray-900 tracking-tight mb-1.5">
//               Payment successful
//             </h1>

//             <p className="text-sm text-gray-600 mb-2">
//               ${paidAmount.toFixed(2)} paid for {summaryLabel}
//             </p>

//             <p className="text-[11px] font-mono text-gray-400 break-all mb-6">
//               {transactionId}
//             </p>

//             <Link
//               href="/dashboard"
//               className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold px-5 py-2.5 transition cursor-pointer"
//             >
//               <span>Go to My Orders</span>
//               <ArrowRight className="h-3.5 w-3.5" />
//             </Link>
//           </>
//         )}

//         {effectiveStatus === "error" && (
//           <>
//             <h1 className="text-xl font-bold text-gray-900 mb-2">
//               Payment verification issue
//             </h1>
//             <p className="text-xs text-gray-500 mb-6">{effectiveErrorMsg}</p>
//             <Link
//               href="/checkout"
//               className="inline-flex items-center justify-center rounded-lg bg-[#D92323] hover:bg-[#b81d1d] text-white text-xs font-semibold px-5 py-2.5 transition"
//             >
//               Back to Checkout
//             </Link>
//           </>
//         )}
//       </div>
//     </div>
//   );
// }
"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, ArrowRight } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { fetchWithJwt, getApiBaseUrl } from "@/lib/jwt-auth";

const CART_STORAGE_KEY = "pizzahub_cart";
const PENDING_STRIPE_ORDER_KEY = "pizzahub_pending_stripe_order";

interface PendingOrderSnapshot {
  customerEmail?: string;
  items?: { name?: string; quantity?: number }[];
  totalAmount?: number;
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f7f9f8] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-gray-100 px-8 py-10 shadow-sm text-sm text-gray-500">
            Verifying your payment...
          </div>
        </div>
      }
    >
      <PaymentSuccessCard />
    </Suspense>
  );
}

function PaymentSuccessCard() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") || "";
  const { data: session } = authClient.useSession();

  const [status, setStatus] = useState<"verifying" | "paid" | "error">(
    "verifying"
  );
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [summaryLabel, setSummaryLabel] = useState<string>("PizzaHub order");
  const [transactionId, setTransactionId] = useState<string>(sessionId);
  const [errorMsg, setErrorMsg] = useState<string>("");

  const effectiveStatus = !sessionId ? "error" : status;
  const effectiveErrorMsg = !sessionId
    ? "Missing Stripe session ID."
    : errorMsg;

  useEffect(() => {
    if (!sessionId) return;

    const rawPending =
      typeof window !== "undefined"
        ? localStorage.getItem(PENDING_STRIPE_ORDER_KEY)
        : null;

    let parsedOrder: PendingOrderSnapshot | null = null;
    if (rawPending) {
      try {
        parsedOrder = JSON.parse(rawPending);
      } catch {
        parsedOrder = null;
      }
    }

    const apiUrl = getApiBaseUrl();
    const userEmail =
      parsedOrder?.customerEmail || session?.user?.email || "";

    (async () => {
      if (typeof parsedOrder?.totalAmount === "number") {
        setPaidAmount(parsedOrder.totalAmount);
      }
      const firstItem = parsedOrder?.items?.[0]?.name;
      if (firstItem) {
        setSummaryLabel(firstItem);
      }

      try {
        const res = await fetchWithJwt(
          `${apiUrl}/verify-order-payment`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              sessionId,
              orderData: parsedOrder || {},
            }),
          },
          userEmail
        );

        const data = await res.json().catch(() => ({}));
        if (!res.ok || data?.success === false) {
          throw new Error(data?.message || "Payment verification failed");
        }

        if (typeof data?.paidAmount === "number" && data.paidAmount > 0) {
          setPaidAmount(data.paidAmount);
        }
        if (data?.transactionId) {
          setTransactionId(String(data.transactionId));
        }

        if (typeof window !== "undefined") {
          localStorage.removeItem(PENDING_STRIPE_ORDER_KEY);
          localStorage.setItem(CART_STORAGE_KEY, JSON.stringify([]));
          window.dispatchEvent(new Event("cart-updated"));
        }

        setStatus("paid");
      } catch (err: unknown) {
        setStatus("error");
        setErrorMsg(
          err instanceof Error ? err.message : "Could not verify payment"
        );
      }
    })();
  }, [sessionId, session?.user?.email]);

  return (
    <div className="min-h-screen bg-[#f7f9f8] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl border border-gray-100 shadow-[0_10px_30px_rgba(15,23,42,0.06)] px-8 py-9 text-center">
        {effectiveStatus === "verifying" && (
          <div className="py-4">
            <div className="mx-auto mb-4 h-11 w-11 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center animate-pulse">
              <Check className="h-6 w-6 text-emerald-600 stroke-[2.5]" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 mb-1">
              Confirming payment...
            </h1>
            <p className="text-xs text-gray-500">
              Please wait while we verify your Stripe transaction.
            </p>
          </div>
        )}

        {effectiveStatus === "paid" && (
          <>
            <div className="mx-auto mb-4 h-12 w-12 rounded-xl bg-gradient-to-b from-emerald-400 to-emerald-600 shadow-sm flex items-center justify-center text-white">
              <Check className="h-7 w-7 stroke-[3]" />
            </div>

            <h1 className="text-[22px] font-bold text-gray-900 tracking-tight mb-1.5">
              Payment successful
            </h1>

            <p className="text-sm text-gray-600 mb-2">
              ${paidAmount.toFixed(2)} paid for {summaryLabel}
            </p>

            <p className="text-[11px] font-mono text-gray-400 break-all mb-6">
              {transactionId}
            </p>

            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold px-5 py-2.5 transition cursor-pointer"
            >
              <span>Go to My Orders</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </>
        )}

        {effectiveStatus === "error" && (
          <>
            <h1 className="text-xl font-bold text-gray-900 mb-2">
              Payment verification issue
            </h1>
            <p className="text-xs text-gray-500 mb-6">{effectiveErrorMsg}</p>
            <Link
              href="/checkout"
              className="inline-flex items-center justify-center rounded-lg bg-[#D92323] hover:bg-[#b81d1d] text-white text-xs font-semibold px-5 py-2.5 transition"
            >
              Back to Checkout
            </Link>
          </>
        )}
      </div>
    </div>
  );
}