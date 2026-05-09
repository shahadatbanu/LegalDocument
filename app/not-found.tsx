'use client';

import React from 'react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-5xl font-bold text-gray-900">404</h1>
        <p className="text-xl text-gray-600 mt-2">Page not found</p>
        <a href="/" className="inline-block mt-6 bg-indigo-600 text-white px-6 py-2 rounded font-medium hover:bg-indigo-700">
          Go Home
        </a>
      </div>
    </div>
  );
}
