
'use client';

import React from 'react';
import { authClient } from '@/lib/auth-client';
import AdminDashboard from '@/components/dashboard/AdminDashboard';
import VendorDashboard from '@/components/dashboard/VendorDashboard';
import CustomerDashboard from '@/components/dashboard/CustomerDashboard';

export default function DashboardPage() {
  const { data: session } = authClient.useSession();
  const user = session?.user as { name?: string; role?: string } | undefined;

  if (!user) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6 animate-pulse">
        <div className="h-5 w-40 bg-gray-200 rounded mb-2" />
        <div className="h-3 w-64 bg-gray-100 rounded" />
      </div>
    );
  }

  const role = (user.role || 'customer').toLowerCase();

  if (role === 'admin') {
    return <AdminDashboard userName={user.name} />;
  }

  if (role === 'vendor') {
    return <VendorDashboard userName={user.name} />;
  }

  return <CustomerDashboard userName={user.name} />;
}