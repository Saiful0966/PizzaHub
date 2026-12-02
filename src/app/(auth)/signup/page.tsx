"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Check,
  ArrowRight,
  ChefHat,
  Flame,
  Clock,
  Sparkles,
} from "lucide-react";
import { FaGoogle } from "react-icons/fa";
import toast, { Toaster } from "react-hot-toast";
import { authClient, signIn } from '@/lib/auth-client';


const SignUp = () => {
  const router = useRouter();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    image: "",
    role: "customer" as "vendor" | "customer",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Password validation checks
  const hasMinLength = formData.password.length >= 8;
  const hasUppercase = /[A-Z]/.test(formData.password);
  const hasLowercase = /[a-z]/.test(formData.password);

  const handleGoogleSignUp = async () => {
  await authClient.signIn.social({
    provider: "google",
    callbackURL: "/", 
  });
 };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    const loadingToast = toast.loading("Creating your account...");

    try {
      const { data, error } = await authClient.signUp.email({
        name: formData.fullName,
        email: formData.email,
        password: formData.password,
        image: formData.image.trim() || undefined,
        role: formData.role.toLowerCase() === "vendor" ? "Vendor" : "Customer",
        callbackURL: "/signin",
      });

      toast.dismiss(loadingToast);

      if (error) {
        toast.error(error.message || "Could not create account");
        return;
      }

      console.log("Better Auth SignUp Success:", data);
      toast.success("Account created successfully!");
      router.push("/signin");
      router.refresh();
    } catch {
      toast.dismiss(loadingToast);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FDF8F5] flex items-center justify-center py-17 px-4 md:px-6 font-sans">
      <Toaster position="top-right" reverseOrder={false} />

      {/* Balanced Main Card Container */}
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-lg overflow-hidden grid grid-cols-1 md:grid-cols-12 border border-gray-100">
        {/* Left Side - Pizza Banner */}
        <div className="md:col-span-5 relative bg-[#3D0505] text-white flex flex-col justify-start overflow-hidden min-h-[420px] md:min-h-full">
          <img
            src="/signUp-logo.png"
            alt="PizzaHub Banner"
            className="absolute inset-0 w-full h-full object-cover object-[center_65%]"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(180deg, rgba(35, 2, 2, 0.88) 0%, rgba(45, 4, 4, 0.72) 48%, rgba(25, 2, 2, 0.12) 80%, rgba(0, 0, 0, 0.18) 100%)",
            }}
          />

          <div className="relative z-10 px-7 pt-8 pb-6">
            <h1 className="text-[30px] font-extrabold tracking-tight leading-[1.15] text-white drop-shadow-md">
              Join <span className="text-[#FBBF24]">PizzaHub</span>
            </h1>

            <p className="text-[18px] font-bold tracking-wide mt-2 text-amber-50 drop-shadow-sm">
              Order. Enjoy. Repeat.
            </p>

            <p className="text-[13px] font-normal text-white/90 mt-2 leading-[1.55] max-w-[245px] drop-shadow-sm">
              Create your account and get started with the best pizza
              experience!
            </p>

            <div className="mt-4 space-y-1.5 text-xs text-amber-50/95 drop-shadow-sm">
              <div className="flex items-center gap-2">
                <Flame className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" />
                <span>Wood-fired fresh crusts & cheesy toppings</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" />
                <span>Fast hot delivery straight to your door</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" />
                <span>Exclusive member deals & easy restaurant setup</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Clean Sign Up Form */}
        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto">
            {/* Header */}
            <div className="text-center mb-4">
              <h2 className="text-2xl font-bold text-gray-900">
                Create Your Account
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                Join PizzaHub and enjoy delicious pizza!
              </p>
            </div>

            {/* Google Button */}
            <button
              onClick={handleGoogleSignUp}
              type="button"
              className="w-full flex items-center justify-center gap-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold py-2.5 px-4 rounded-lg text-sm transition shadow-sm cursor-pointer"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            {/* Divider */}
            <div className="relative flex py-3 items-center">
              <div className="flex-grow border-t border-gray-200"></div>
              <span className="flex-shrink mx-3 text-[11px] text-gray-400 font-medium">
                OR
              </span>
              <div className="flex-grow border-t border-gray-200"></div>
            </div>

            {/* Form */}
            <form
              onSubmit={handleSubmit}
              autoComplete="off"
              className="space-y-3.5"
            >
              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    name="name"
                    autoComplete="off"
                    required
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={(e) =>
                      setFormData({ ...formData, fullName: e.target.value })
                    }
                    className="w-full pl-9 pr-3 py-2 text-sm bg-white text-gray-900 border border-gray-200 rounded-lg focus:outline-none focus:border-[#D91B24] focus:ring-1 focus:ring-[#D91B24]"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    name="signup_email_field"
                    autoComplete="off"
                    required
                    placeholder="Enter your email address"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="w-full pl-9 pr-3 py-2 text-sm bg-white text-gray-900 border border-gray-200 rounded-lg focus:outline-none focus:border-[#D91B24] focus:ring-1 focus:ring-[#D91B24]"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    name="signup_password_field"
                    autoComplete="new-password"
                    required
                    placeholder="Create a password"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    className="w-full pl-9 pr-10 py-2 text-sm bg-white text-gray-900 border border-gray-200 rounded-lg focus:outline-none focus:border-[#D91B24] focus:ring-1 focus:ring-[#D91B24]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {/* Password Validation */}
                <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px]">
                  <span
                    className={`flex items-center gap-1 ${hasMinLength ? "text-green-600" : "text-gray-500"}`}
                  >
                    <Check className="w-3 h-3" /> Minimum 8 characters
                  </span>
                  <span
                    className={`flex items-center gap-1 ${hasUppercase ? "text-green-600" : "text-gray-500"}`}
                  >
                    <Check className="w-3 h-3" /> 1 uppercase
                  </span>
                  <span
                    className={`flex items-center gap-1 ${hasLowercase ? "text-green-600" : "text-gray-500"}`}
                  >
                    <Check className="w-3 h-3" /> 1 lowercase
                  </span>
                </div>
              </div>

              {/* Profile Image URL */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Profile Image URL{" "}
                  <span className="text-gray-400 font-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <ImageIcon className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    name="image"
                    placeholder="https://example.com/avatar.jpg"
                    value={formData.image}
                    onChange={(e) =>
                      setFormData({ ...formData, image: e.target.value })
                    }
                    className="w-full pl-9 pr-3 py-2 text-sm bg-white text-gray-900 border border-gray-200 rounded-lg focus:outline-none focus:border-[#D91B24] focus:ring-1 focus:ring-[#D91B24]"
                  />
                </div>
              </div>

              {/* Account Role Selector */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Account Role
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, role: "vendor" })}
                    className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg border transition ${
                      formData.role === "vendor"
                        ? "border-[#D91B24] bg-red-50/40 text-[#D91B24]"
                        : "border-gray-200 hover:bg-gray-50 text-gray-600"
                    }`}
                  >
                    <ChefHat className="w-4 h-4 shrink-0" />
                    <span className="text-xs font-semibold">Vendor</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setFormData({ ...formData, role: "customer" })
                    }
                    className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg border transition ${
                      formData.role === "customer"
                        ? "border-[#D91B24] bg-red-50/40 text-[#D91B24]"
                        : "border-gray-200 hover:bg-gray-50 text-gray-600"
                    }`}
                  >
                    <User className="w-4 h-4 shrink-0" />
                    <span className="text-xs font-semibold">Customer</span>
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#D91B24] hover:bg-[#b8141c] disabled:opacity-60 text-white font-semibold py-2.5 px-4 rounded-lg text-sm flex items-center justify-center gap-2 transition shadow-md mt-1"
              >
                <span>{isSubmitting ? "Signing Up..." : "Sign Up"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Footer Link */}
            <p className="text-center text-xs text-gray-500 mt-4">
              Already have an account?{" "}
              <a
                href="/signin"
                className="text-[#D91B24] font-semibold hover:underline"
              >
                Sign In
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUp;
