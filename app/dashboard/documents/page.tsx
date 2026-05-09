'use client';

import React, { useEffect, useState } from 'react';
import { documentsAPI } from '@/lib/api';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDocuments();
  }, []);

  async function fetchDocuments() {
    try {
      const res = await documentsAPI.list();
      setDocuments(res.data.documents);
    } catch (error) {
      toast.error('Failed to load documents');
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <div className="text-center py-8">Loading documents...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Documents</h1>
          <p className="text-gray-600 mt-2">Manage your legal documents</p>
        </div>
        <Link href="/dashboard/documents/new">
          <button className="bg-indigo-600 text-white px-6 py-2 rounded font-medium hover:bg-indigo-700">
            + New Document
          </button>
        </Link>
      </div>

      <div className="space-y-3">
        {documents.map((doc) => (
          <Link key={doc._id} href={`/dashboard/documents/${doc._id}`}>
            <div className="bg-white rounded-lg shadow hover:shadow-md transition p-6 cursor-pointer">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">{doc.title}</h3>
                  {doc.description && (
                    <p className="text-sm text-gray-600 mt-1">{doc.description}</p>
                  )}
                  <div className="flex gap-4 mt-3 text-xs text-gray-500">
                    <span>Created: {new Date(doc.createdAt).toLocaleDateString()}</span>
                    {doc.category && <span>Category: {doc.category}</span>}
                  </div>
                </div>
                <span className={`text-xs px-3 py-1 rounded font-medium whitespace-nowrap ml-4 ${
                  doc.status === 'completed' ? 'bg-green-100 text-green-800' :
                  doc.status === 'draft' ? 'bg-gray-100 text-gray-800' :
                  doc.status === 'pending-signature' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-blue-100 text-blue-800'
                }`}>
                  {doc.status}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {documents.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg">
          <p className="text-gray-600 mb-4">No documents yet</p>
          <Link href="/dashboard/documents/new">
            <button className="bg-indigo-600 text-white px-6 py-2 rounded font-medium hover:bg-indigo-700">
              Create Your First Document
            </button>
          </Link>
        </div>
      )}
    </div>
  );
}
