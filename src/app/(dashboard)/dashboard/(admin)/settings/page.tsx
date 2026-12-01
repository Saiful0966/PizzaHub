
"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Camera,
  CloudUpload,
  Mail,
  MapPin,
  Phone,
  Save,
  User,
  UserCog,
} from "lucide-react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
// JWT  Authorization Bearer token
import { fetchWithJwt, getApiBaseUrl } from "@/lib/jwt-auth";

interface UserProfileDoc {
  email?: string;
  name?: string;
  phone?: string;
  address?: string;
  image?: string;
}

export default function ProfileSettingsPage() {
  const { data: session } = authClient.useSession();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const sessionEmail = (session?.user?.email || "").trim().toLowerCase();
  const sessionName = session?.user?.name || "";
  const sessionImage = session?.user?.image || "";

  const [fullName, setFullName] = useState<string>("");
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [address, setAddress] = useState<string>("");
  const [profileImage, setProfileImage] = useState<string>("");
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const resolvedFullName = fullName || sessionName;
  const resolvedEmail = sessionEmail;
  const resolvedImage = profileImage || sessionImage;

  // 2. Retrieve the current user's profile from the protected GET /users endpoint using fetchWithJwt.
  useEffect(() => {
    if (!sessionEmail) return;
    const apiUrl = getApiBaseUrl();
    if (!apiUrl) return;

    fetchWithJwt(`${apiUrl}/users`, { cache: "no-store" }, sessionEmail)
      .then((res) => (res.ok ? res.json() : []))
      .then((users: UserProfileDoc[]) => {
        if (!Array.isArray(users)) return;
        const matched = users.find(
          (u) => (u.email || "").trim().toLowerCase() === sessionEmail
        );
        if (matched) {
          if (matched.name) setFullName(matched.name);
          if (typeof matched.phone === "string") setPhoneNumber(matched.phone);
          if (typeof matched.address === "string") setAddress(matched.address);
          if (typeof matched.image === "string" && matched.image) {
            setProfileImage(matched.image);
          }
        }
      })
      .catch(() => {});
  }, [sessionEmail]);

  const handleImageFile = (file?: File) => {
    if (!file) return;

    const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      toast.error("Please select a JPG or PNG image");
      return;
    }

    // Max 2MB
    const maxBytes = 2 * 1024 * 1024;
    if (file.size > maxBytes) {
      toast.error("Image size must be 2MB or less");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setProfileImage(reader.result);
        toast.success("Profile photo selected. Click Update Profile to save.");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();

    const targetEmail = sessionEmail;
    if (!targetEmail) {
      toast.error("Email address is required");
      return;
    }

    const apiUrl = getApiBaseUrl();
    if (!apiUrl) {
      toast.error("API URL is not configured");
      return;
    }

    try {
      setIsSaving(true);
      //  verify Token
      const res = await fetchWithJwt(
        `${apiUrl}/users`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: targetEmail,
            name: resolvedFullName.trim(),
            phone: phoneNumber.trim(),
            address: address.trim(),
            image: resolvedImage,
          }),
        },
        targetEmail
      );

      const data = await res.json().catch(() => ({}));
      if (!res.ok || data?.success === false) {
        throw new Error(data?.message || "Failed to update profile");
      }

      toast.success("Profile updated successfully!", {
        id: "profile-updated-toast",
      });
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Could not update profile"
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="relative overflow-hidden rounded-2xl border border-rose-100/80 bg-gradient-to-r from-[#FFF5F2] via-[#FFF9F7] to-[#FFEBE4] p-6 sm:p-8 shadow-2xs">
        <div className="flex items-center gap-4 relative z-10">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-100/90 text-[#D91B24] border border-rose-200/70 shrink-0">
            <UserCog className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
              Profile Settings
            </h1>
            <p className="text-sm text-gray-600 mt-0.5">
              Manage your profile information
            </p>
          </div>
        </div>

        <img
          src="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop&q=80"
          alt="Pizza banner"
          className="hidden md:block h-44 w-44 rounded-full object-cover border-4 border-white shadow-md absolute -right-5 -bottom-6"
        />
      </div>

      {/* Main Two-Column Profile Form Grid */}
      <form
        onSubmit={handleUpdateProfile}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
      >
        {/* Left Card: Personal Information */}
        <div className="lg:col-span-8 rounded-2xl border border-gray-100 bg-white p-6 sm:p-7 shadow-2xs flex flex-col justify-between space-y-6">
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-base font-bold text-gray-900">
              <User className="h-4 w-4 text-[#D91B24]" />
              <span>Personal Information</span>
            </div>

            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
              {/* Avatar with Camera Overlay */}
              <div className="relative shrink-0">
                <img
                  src={resolvedImage || "/pizzahub-logo.png"}
                  alt={resolvedFullName || "User avatar"}
                  className="h-28 w-28 rounded-full object-cover border-4 border-rose-50 shadow-sm bg-gray-100"
                />
                <button
                  type="button"
                  aria-label="Change avatar"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-1 right-1 flex h-8 w-8 items-center justify-center rounded-full bg-[#D91B24] hover:bg-[#b8151d] text-white shadow-sm border-2 border-white transition cursor-pointer"
                >
                  <Camera className="h-4 w-4" />
                </button>
              </div>

              {/* Input Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full flex-1">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="h-4 w-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={resolvedFullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Saiful Islam"
                      className="w-full rounded-xl border border-gray-200 bg-white pl-10 pr-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-[#D91B24] transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="h-4 w-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    {/* Email disabled */}
                    <input
                      type="email"
                      value={resolvedEmail}
                      readOnly
                      disabled
                      placeholder="admin@pizzahub.com"
                      className="w-full rounded-xl border border-gray-200 bg-gray-100 pl-10 pr-3.5 py-2.5 text-sm text-gray-500 outline-none cursor-not-allowed"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="h-4 w-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+880 1234 567890"
                      className="w-full rounded-xl border border-gray-200 bg-white pl-10 pr-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-[#D91B24] transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    Address
                  </label>
                  <div className="relative">
                    <MapPin className="h-4 w-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Dhaka, Bangladesh"
                      className="w-full rounded-xl border border-gray-200 bg-white pl-10 pr-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-[#D91B24] transition"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#D91B24] hover:bg-[#b8151d] py-3 text-sm font-bold text-white shadow-xs transition disabled:opacity-60 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>{isSaving ? "Updating Profile..." : "Update Profile"}</span>
          </button>
        </div>

        {/* Right Card Change Profile Picture */}
        <div className="lg:col-span-4 rounded-2xl border border-gray-100 bg-white p-6 shadow-2xs flex flex-col justify-between space-y-5">
          <div className="flex items-center gap-2 text-base font-bold text-gray-900">
            <Camera className="h-4 w-4 text-[#D91B24]" />
            <span>Change Profile Picture</span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => handleImageFile(e.target.files?.[0])}
            className="hidden"
          />

          <div
            role="button"
            tabIndex={0}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleImageFile(e.dataTransfer.files?.[0]);
            }}
            className={`flex-1 min-h-[175px] rounded-2xl border-2 border-dashed flex flex-col items-center justify-center text-center px-4 py-6 transition cursor-pointer ${
              isDragging
                ? "border-[#D91B24] bg-rose-50/60"
                : "border-gray-200 hover:border-[#D91B24]/60 bg-[#FFFCFB]"
            }`}
          >
            <CloudUpload className="h-9 w-9 text-[#D91B24] mb-2.5" />
            <p className="text-sm font-bold text-gray-800">Click to upload</p>
            <p className="text-xs text-gray-500 mt-0.5">or drag and drop</p>
            <p className="text-[11px] text-gray-400 mt-1.5">
              JPG, PNG (Max 2MB)
            </p>
          </div>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#D91B24] text-[#D91B24] hover:bg-rose-50 py-2.5 text-sm font-bold transition cursor-pointer"
          >
            <Camera className="h-4 w-4" />
            <span>Change Photo</span>
          </button>
        </div>
      </form>
    </div>
  );
}