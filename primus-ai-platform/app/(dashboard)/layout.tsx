'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store/auth-store';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { mockUsers } from '@/lib/mock-data/users';

export default function DashboardRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { isAuthenticated, user, login } = useAuthStore();

  useEffect(() => {
    // Auto-login demo user for testing (only once)
    if (!isAuthenticated && !user) {
      login('demo@primussolutions.ai', 'demo123').catch(() => {
        // Silently handle errors
      });
    }
  }, []); // Empty dependency array - only run once on mount

  // Show nothing while checking authentication
  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  return <DashboardLayout>{children}</DashboardLayout>;
}

