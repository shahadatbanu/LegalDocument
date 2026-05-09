'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/context/AuthContext';
import Link from 'next/link';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user, loading, logout } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md">
        <div className="p-6 border-b">
          <h2 className="text-2xl font-bold text-indigo-600">Lexova</h2>
        </div>

        <nav className="p-4 space-y-2">
          <Link href="/dashboard" className="block px-4 py-2 rounded hover:bg-indigo-50 text-gray-700 font-medium">
            Dashboard
          </Link>
          <Link href="/dashboard/documents" className="block px-4 py-2 rounded hover:bg-indigo-50 text-gray-700">
            Documents
          </Link>
          <Link href="/dashboard/bookings" className="block px-4 py-2 rounded hover:bg-indigo-50 text-gray-700">
            Bookings
          </Link>
          <Link href="/dashboard/lawyers" className="block px-4 py-2 rounded hover:bg-indigo-50 text-gray-700">
            Find Lawyers
          </Link>
          <Link href="/dashboard/settings" className="block px-4 py-2 rounded hover:bg-indigo-50 text-gray-700">
            Settings
          </Link>
        </nav>

        <div className="absolute bottom-0 left-0 right-0 w-64 p-4 border-t bg-white">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-indigo-200 rounded-full flex items-center justify-center">
              <span className="text-sm font-bold text-indigo-600">
                {user.firstName[0]}{user.lastName[0]}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-900 truncate">{user.firstName} {user.lastName}</p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full px-4 py-2 text-sm bg-indigo-100 text-indigo-600 rounded hover:bg-indigo-200 font-medium"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
