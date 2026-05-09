'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/app/context/AuthContext';
import { documentsAPI, bookingsAPI } from '@/lib/api';
import Link from 'next/link';

export default function DashboardPage() {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const [docsRes, bookingsRes] = await Promise.all([
        documentsAPI.list(),
        bookingsAPI.list()
      ]);
      setDocuments(docsRes.data.documents.slice(0, 5));
      setBookings(bookingsRes.data.bookings.slice(0, 5));
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg p-8">
        <h1 className="text-3xl font-bold mb-2">Welcome, {user?.firstName}!</h1>
        <p className="text-indigo-100">Manage your legal documents and connect with lawyers.</p>
      </div>

      {/* Quick stats */}
      <div className="grid md:grid-cols-4 gap-4">
        {[
          { label: 'Documents', value: documents.length },
          { label: 'Bookings', value: bookings.length },
          { label: 'Plan', value: user?.subscription?.plan || 'Free' },
          { label: 'Status', value: user?.subscription?.status || 'Inactive' }
        ].map((stat, idx) => (
          <div key={idx} className="bg-white rounded-lg p-6 shadow">
            <p className="text-gray-600 text-sm mb-1">{stat.label}</p>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Recent documents */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-900">Recent Documents</h2>
          <Link href="/dashboard/documents" className="text-indigo-600 hover:underline text-sm font-medium">
            View All
          </Link>
        </div>
        {documents.length > 0 ? (
          <div className="space-y-3">
            {documents.map((doc) => (
              <div key={doc._id} className="flex items-center justify-between p-4 border rounded hover:bg-gray-50">
                <div>
                  <p className="font-medium text-gray-900">{doc.title}</p>
                  <p className="text-sm text-gray-500">{new Date(doc.createdAt).toLocaleDateString()}</p>
                </div>
                <span className={`text-xs px-3 py-1 rounded font-medium ${
                  doc.status === 'completed' ? 'bg-green-100 text-green-800' :
                  doc.status === 'draft' ? 'bg-gray-100 text-gray-800' :
                  'bg-blue-100 text-blue-800'
                }`}>
                  {doc.status}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">No documents yet</p>
        )}
      </div>

      {/* Recent bookings */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-900">Recent Bookings</h2>
          <Link href="/dashboard/bookings" className="text-indigo-600 hover:underline text-sm font-medium">
            View All
          </Link>
        </div>
        {bookings.length > 0 ? (
          <div className="space-y-3">
            {bookings.map((booking) => (
              <div key={booking._id} className="flex items-center justify-between p-4 border rounded hover:bg-gray-50">
                <div>
                  <p className="font-medium text-gray-900">{booking.subject}</p>
                  <p className="text-sm text-gray-500">{new Date(booking.scheduledAt).toLocaleDateString()}</p>
                </div>
                <span className={`text-xs px-3 py-1 rounded font-medium ${
                  booking.status === 'completed' ? 'bg-green-100 text-green-800' :
                  booking.status === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {booking.status}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">No bookings yet</p>
        )}
      </div>
    </div>
  );
}
