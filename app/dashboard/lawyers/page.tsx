'use client';

import React, { useEffect, useState } from 'react';
import { lawyersAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function LawyersPage() {
  const [lawyers, setLawyers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLawyers();
  }, []);

  async function fetchLawyers() {
    try {
      const res = await lawyersAPI.list();
      setLawyers(res.data.lawyers);
    } catch (error) {
      toast.error('Failed to load lawyers');
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <div className="text-center py-8">Loading lawyers...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Find a Lawyer</h1>
        <p className="text-gray-600 mt-2">Browse and connect with qualified legal professionals</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {lawyers.map((lawyer) => (
          <div key={lawyer._id} className="bg-white rounded-lg shadow hover:shadow-lg transition p-6">
            <div className="flex items-start gap-4 mb-4">
              <div className="w-12 h-12 bg-indigo-200 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="font-bold text-indigo-600">
                  {lawyer.user?.firstName?.[0]}{lawyer.user?.lastName?.[0]}
                </span>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">
                  {lawyer.user?.firstName} {lawyer.user?.lastName}
                </h3>
                <p className="text-sm text-gray-500">{lawyer.specializations?.[0] || 'General Practice'}</p>
              </div>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Rating:</span>
                <span className="font-medium text-yellow-500">
                  ⭐ {lawyer.rating || 'N/A'} ({lawyer.reviewCount || 0} reviews)
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Hourly Rate:</span>
                <span className="font-medium">${lawyer.hourlyRate}/hr</span>
              </div>
            </div>

            {lawyer.biography && (
              <p className="text-sm text-gray-600 mb-4 line-clamp-2">{lawyer.biography}</p>
            )}

            <Link href={`/dashboard/lawyers/${lawyer._id}`}>
              <button className="w-full bg-indigo-600 text-white py-2 rounded font-medium hover:bg-indigo-700">
                View Profile
              </button>
            </Link>
          </div>
        ))}
      </div>

      {lawyers.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg">
          <p className="text-gray-600">No lawyers found. Try adjusting your filters.</p>
        </div>
      )}
    </div>
  );
}
