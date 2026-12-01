
"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Check,
  Crown,
  Gift,
  Rocket,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { fetchWithJwt, getApiBaseUrl } from "@/lib/jwt-auth";

type PlanId = "free" | "premium" | "business";

interface VendorUserDoc {
  email?: string;
  isPremiumVendor?: boolean;
  subscriptionPlan?: string;
  subscriptionStatus?: string;
}

const FREE_PLAN_FEATURES = [
  "Up to 5 active menu items",
  "Standard menu listing in Browse Menu",
  "Basic order & status management",
  "Standard email support",
];

const PREMIUM_PLAN_FEATURES = [
  "Up to 15 menu items (10+ extra slots)",
  "Verified Premium Vendor Badge on items",
  "Featured placement in menu listings",
  "Priority customer & order support",
  "Daily order & revenue summary",
];

const BUSINESS_PLAN_FEATURES = [
  "Unlimited menu items for your kitchen",
  "Everything in Premium Plan included",
  "Top search & category ranking boost",
  "Promotional spotlight & menu highlights",
  "Dedicated priority vendor support",
];

const HIGHLIGHT_CARDS = [
  {
    title: "More Visibility",
    subtitle: "Stand out in Browse Menu & featured spots.",
    icon: Rocket,
    iconBg: "bg-rose-50 text-[#D91B24]",
  },
  {
    title: "Increase Orders",
    subtitle: "Attract hungry pizza lovers and boost daily sales.",
    icon: TrendingUp,
    iconBg: "bg-emerald-50 text-emerald-600",
  },
  {
    title: "Premium Badge",
    subtitle: "Build instant trust with a verified vendor badge.",
    icon: ShieldCheck,
    iconBg: "bg-amber-50 text-amber-600",
  },
];

function SubscriptionContent() {
  const searchParams = useSearchParams();
  const { data: session } = authClient.useSession();

  const userEmail = (session?.user?.email || "").trim().toLowerCase();
  const userName = session?.user?.name || "PizzaHub Vendor";

  const [activePlan, setActivePlan] = useState<PlanId>("free");
  const [loadingPlan, setLoadingPlan] = useState<PlanId | null>(null);

  // Ref guard to prevent duplicate calls in React Strict Mode.
  const handledKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!userEmail) return;
    const apiUrl = getApiBaseUrl();
    if (!apiUrl) return;

    //  /users verify Token 
    fetchWithJwt(`${apiUrl}/users`, { cache: "no-store" }, userEmail)
      .then((res) => (res.ok ? res.json() : []))
      .then((users: VendorUserDoc[]) => {
        if (!Array.isArray(users)) return;
        const matched = users.find(
          (u) => (u.email || "").trim().toLowerCase() === userEmail
        );
        if (
          matched?.isPremiumVendor ||
          matched?.subscriptionStatus === "active"
        ) {
          const plan = String(
            matched.subscriptionPlan || "premium"
          ).toLowerCase();
          setActivePlan(plan === "business" ? "business" : "premium");
        }
      })
      .catch(() => {});
  }, [userEmail]);

  useEffect(() => {
    const isSuccess = searchParams.get("success") === "true";
    const isCanceled = searchParams.get("canceled") === "true";
    const sessionId = searchParams.get("session_id");
    const planParam = searchParams.get("plan");

    if (isCanceled) {
      const cancelKey = "sub-canceled";
      if (handledKeyRef.current === cancelKey) return;
      handledKeyRef.current = cancelKey;

      toast.error("Payment was canceled", { id: cancelKey });
      if (typeof window !== "undefined") {
        window.history.replaceState({}, "", "/dashboard/subscription");
      }
      return;
    }

    if (isSuccess && sessionId) {
      const guardKey = `pizzahub_sub_verified_${sessionId}`;

      // Prevent duplicate processing of the same sessionId in Strict Mode or on page reload.
      if (handledKeyRef.current === guardKey) return;
      handledKeyRef.current = guardKey;

      if (
        typeof window !== "undefined" &&
        window.sessionStorage.getItem(guardKey)
      ) {
        window.history.replaceState({}, "", "/dashboard/subscription");
        return;
      }

      const apiUrl = getApiBaseUrl();
      if (!apiUrl) return;

      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(guardKey, "true");
      }

      // The Stripe payment verification route (/verify-subscription-session) is JWT-protected.
      // Use fetchWithJwt() to send the authentication token in the request headers.
      fetchWithJwt(
        `${apiUrl}/verify-subscription-session`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId }),
        },
        userEmail
      )
        .then((res) => res.json())
        .then((data) => {
          if (data?.success) {
            const nextPlan: PlanId =
              planParam === "business" || data?.plan === "business"
                ? "business"
                : "premium";
            setActivePlan(nextPlan);
            toast.success(
              "Subscription activated! You can now add more menu items.",
              { id: guardKey }
            );
            if (typeof window !== "undefined") {
              window.history.replaceState({}, "", "/dashboard/subscription");
            }
          } else if (typeof window !== "undefined") {
            window.sessionStorage.removeItem(guardKey);
          }
        })
        .catch(() => {
          if (typeof window !== "undefined") {
            window.sessionStorage.removeItem(guardKey);
          }
        });
    }
  }, [searchParams, userEmail]);

  const handleUpgrade = async (
    plan: "premium" | "business",
    amountCents: number
  ) => {
    const apiUrl = getApiBaseUrl();
    if (!apiUrl) {
      toast.error("API URL is not configured");
      return;
    }

    if (!userEmail) {
      toast.error("Please sign in with your vendor account first");
      return;
    }

    try {
      setLoadingPlan(plan);
      //  /create-subscription-checkout JWT 
      const res = await fetchWithJwt(
        `${apiUrl}/create-subscription-checkout`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: userEmail,
            name: userName,
            plan,
            amountCents,
          }),
        },
        userEmail
      );

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.url) {
        toast.error(data?.message || "Failed to initialize Stripe checkout");
        return;
      }

      window.location.href = data.url;
    } catch {
      toast.error("Something went wrong starting payment");
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner Header */}
      <div className="relative overflow-hidden rounded-2xl border border-rose-100/80 bg-gradient-to-r from-[#FFF6F2] via-[#FFF9F6] to-[#FFECE5] p-6 sm:p-8 shadow-2xs">
        <div className="max-w-xl space-y-2 relative z-10">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            Upgrade to Premium
          </h1>
          <p className="text-sm text-gray-600">
            Get more visibility and grow your pizza business.
          </p>
        </div>

        <img
          src="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop&q=80"
          alt="Freshly baked pizza"
          className="hidden md:block h-44 w-44 rounded-full object-cover border-4 border-white shadow-md absolute -right-6 -bottom-6"
        />
      </div>

      {/*  Pricing Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch pt-2">
        {/* Free Plan */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-2xs flex flex-col justify-between">
          <div className="space-y-5">
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-[#D91B24]">
                <Gift className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-extrabold text-gray-900">
                Free Plan
              </h2>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-gray-900">
                  $0
                </span>
                <span className="text-xs font-semibold text-gray-500">
                  / month
                </span>
              </div>
              <p className="text-xs text-gray-500">
                Get started with essential kitchen tools.
              </p>
            </div>

            <div className="border-t border-gray-100 pt-4">
              <ul className="space-y-2.5 text-xs sm:text-sm text-gray-700">
                {FREE_PLAN_FEATURES.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 text-[#D91B24] shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-6">
            <button
              type="button"
              disabled
              className="w-full rounded-xl border border-rose-200 bg-rose-50/50 py-2.5 text-sm font-bold text-[#D91B24] cursor-default"
            >
              {activePlan === "free" ? "Current Plan" : "Free Tier"}
            </button>
          </div>
        </div>

        {/* Premium Plan Most Popular */}
        <div className="relative rounded-2xl border-2 border-[#D91B24] bg-gradient-to-b from-[#FFFDFC] to-[#FFF7F5] p-6 shadow-md flex flex-col justify-between">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#D91B24] px-3 py-1 text-[11px] font-bold text-white shadow-2xs absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap">
            <Sparkles className="h-3 w-3" />
            <span>Most Popular</span>
          </span>

          <div className="space-y-5 pt-1">
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
                <Crown className="h-6 w-6 fill-amber-500 text-amber-600" />
              </div>
              <h2 className="text-lg font-extrabold text-gray-900">
                Premium Plan
              </h2>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-[#D91B24]">
                  $19
                </span>
                <span className="text-xs font-semibold text-gray-500">
                  / month
                </span>
              </div>
              <p className="text-xs text-gray-500">
                Grow your pizza sales with premium perks.
              </p>
            </div>

            <div className="border-t border-rose-100 pt-4">
              <ul className="space-y-2.5 text-xs sm:text-sm text-gray-700">
                {PREMIUM_PLAN_FEATURES.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 text-[#D91B24] shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-6">
            <button
              type="button"
              disabled={loadingPlan === "premium" || activePlan === "premium"}
              onClick={() => handleUpgrade("premium", 1900)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#D91B24] hover:bg-[#b8151d] py-2.5 text-sm font-bold text-white transition cursor-pointer disabled:opacity-60"
            >
              <span>
                {activePlan === "premium"
                  ? "Active Plan"
                  : loadingPlan === "premium"
                  ? "Redirecting..."
                  : "Upgrade Now"}
              </span>
              {activePlan !== "premium" && <ArrowRight className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Business Plan */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-2xs flex flex-col justify-between">
          <div className="space-y-5">
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <Rocket className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-extrabold text-gray-900">
                Business Plan
              </h2>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-[#D91B24]">
                  $27
                </span>
                <span className="text-xs font-semibold text-gray-500">
                  / month
                </span>
              </div>
              <p className="text-xs text-gray-500">
                Scale your restaurant with maximum reach.
              </p>
            </div>

            <div className="border-t border-gray-100 pt-4">
              <ul className="space-y-2.5 text-xs sm:text-sm text-gray-700">
                {BUSINESS_PLAN_FEATURES.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 text-[#D91B24] shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-6">
            <button
              type="button"
              disabled={loadingPlan === "business" || activePlan === "business"}
              onClick={() => handleUpgrade("business", 2700)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#D91B24] hover:bg-[#b8151d] py-2.5 text-sm font-bold text-white transition cursor-pointer disabled:opacity-60"
            >
              <span>
                {activePlan === "business"
                  ? "Active Plan"
                  : loadingPlan === "business"
                  ? "Redirecting..."
                  : "Upgrade Now"}
              </span>
              {activePlan !== "business" && <ArrowRight className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Bottom 3 Highlight Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
        {HIGHLIGHT_CARDS.map((card) => {
          const IconComponent = card.icon;
          return (
            <div
              key={card.title}
              className="rounded-2xl border border-gray-100 bg-white p-4 shadow-2xs flex items-center gap-3.5"
            >
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl shrink-0 ${card.iconBg}`}
              >
                <IconComponent className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-extrabold text-gray-900">
                  {card.title}
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">{card.subtitle}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function SubscriptionPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center text-sm text-gray-500">
          Loading subscription plans...
        </div>
      }
    >
      <SubscriptionContent />
    </Suspense>
  );
}