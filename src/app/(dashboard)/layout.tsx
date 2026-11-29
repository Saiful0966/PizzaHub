
'use client';

import React, { useState } from 'react';
import { Menu } from 'lucide-react';
import DashboardSidebar from '@/components/dashboard/dashboardSidebar';
import { authClient } from '@/lib/auth-client';
import { Toaster } from "react-hot-toast";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Get the logged-in user's information from the session.
  const { data: session } = authClient.useSession();
  const user = session?.user as
    | { name?: string; email?: string; image?: string | null; role?: string }
    | undefined;

  // Loading state while waiting for the session data.
  const isLoadingSession = !user;

  // Use the actual role from the session; fall back to "Customer" if unavailable.
  const userRole = user?.role || 'Customer';

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FDF8F5] flex flex-col font-sans">
        {/* Toggle button to open the sidebar on small screens.   */}
      <div className="md:hidden px-4 py-2 bg-white border-b border-gray-200 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700"
        >
          <Menu className="w-4 h-4" />
          <span>Menu</span>
        </button>
        <span className="text-xs font-semibold text-gray-500">
          {isLoadingSession ? 'Loading...' : userRole}
        </span>
      </div>

     {/* Sidebar on the left and main content on the right. */}
      <div className="flex-1 flex items-start">
        <DashboardSidebar
          role={userRole}
          userName={user?.name}
          userImage={user?.image}
          isLoadingSession={isLoadingSession}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />

        {/* Main content section on the right where the page content scrolls. */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 overflow-y-auto">
          <Toaster position="top-right" />
          {children}
        </main>
      </div>
    </div>
  );
}

