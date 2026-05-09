import type { Metadata } from 'next';
import { AuthProvider } from '@/app/context/AuthContext';
import { Toaster } from 'react-hot-toast';
import '@/app/styles/globals.css';

export const metadata: Metadata = {
  title: 'Lexova - Legal Platform',
  description: 'Lexova Legal Platform - Document Management, E-Signature, and Lawyer Marketplace',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          {children}
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
