import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import './styles/globals.css';

// Lazy-loaded pages
const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const VerifyEmail = lazy(() => import('./pages/VerifyEmail'));
const Pricing = lazy(() => import('./pages/Pricing'));
const LawyerSearch = lazy(() => import('./pages/LawyerSearch'));
const LawyerProfile = lazy(() => import('./pages/LawyerProfile'));
const SignDocument = lazy(() => import('./pages/SignDocument'));
const SharedDocument = lazy(() => import('./pages/SharedDocument'));

// Dashboard pages
const Dashboard = lazy(() => import('./pages/dashboard/Dashboard'));
const MyDocuments = lazy(() => import('./pages/dashboard/MyDocuments'));
const CreateDocument = lazy(() => import('./pages/dashboard/CreateDocument'));
const DocumentView = lazy(() => import('./pages/dashboard/DocumentView'));
const Templates = lazy(() => import('./pages/dashboard/Templates'));
const ESignature = lazy(() => import('./pages/dashboard/ESignature'));
const LawyerMarketplace = lazy(() => import('./pages/dashboard/LawyerMarketplace'));
const BookConsultation = lazy(() => import('./pages/dashboard/BookConsultation'));
const MyBookings = lazy(() => import('./pages/dashboard/MyBookings'));
const Messages = lazy(() => import('./pages/dashboard/Messages'));
const AIAssistant = lazy(() => import('./pages/dashboard/AIAssistant'));
const BusinessReg = lazy(() => import('./pages/dashboard/BusinessReg'));
const Subscription = lazy(() => import('./pages/dashboard/Subscription'));
const Settings = lazy(() => import('./pages/dashboard/Settings'));

// Admin pages
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));
const AdminLawyers = lazy(() => import('./pages/admin/AdminLawyers'));
const AdminDocuments = lazy(() => import('./pages/admin/AdminDocuments'));
const AdminTemplates = lazy(() => import('./pages/admin/AdminTemplates'));
const AdminPayments = lazy(() => import('./pages/admin/AdminPayments'));

// Lawyer pages
const LawyerDashboard = lazy(() => import('./pages/lawyer/LawyerDashboard'));
const LawyerBookings = lazy(() => import('./pages/lawyer/LawyerBookings'));
const LawyerClients = lazy(() => import('./pages/lawyer/LawyerClients'));
const LawyerSetup = lazy(() => import('./pages/lawyer/LawyerSetup'));

const Spinner = () => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#faf8f3' }}>
    <div style={{ textAlign: 'center' }}>
      <div style={{ width: 48, height: 48, border: '3px solid #e2d9c5', borderTopColor: '#c8a96e', borderRadius: '50%', animation: 'spin 0.7s linear infinite', margin: '0 auto 16px' }} />
      <p style={{ color: '#718096', fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem' }}>Loading Lexova...</p>
    </div>
  </div>
);

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  return children;
};

const AppRoutes = () => (
  <Suspense fallback={<Spinner />}>
    <Routes>
      {/* Public */}
      <Route path="/" element={<Home />} />
      <Route path="/pricing" element={<Pricing />} />
      <Route path="/lawyers" element={<LawyerSearch />} />
      <Route path="/lawyers/:id" element={<LawyerProfile />} />
      <Route path="/sign/:documentId/:token" element={<SignDocument />} />
      <Route path="/shared-document/:token" element={<SharedDocument />} />
      <Route path="/verify-email/:token" element={<VerifyEmail />} />

      {/* Auth */}
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
      <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
      <Route path="/reset-password/:token" element={<PublicRoute><ResetPassword /></PublicRoute>} />

      {/* Client Dashboard */}
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/dashboard/documents" element={<ProtectedRoute><MyDocuments /></ProtectedRoute>} />
      <Route path="/dashboard/documents/create" element={<ProtectedRoute><CreateDocument /></ProtectedRoute>} />
      <Route path="/dashboard/documents/:id" element={<ProtectedRoute><DocumentView /></ProtectedRoute>} />
      <Route path="/dashboard/templates" element={<ProtectedRoute><Templates /></ProtectedRoute>} />
      <Route path="/dashboard/esign" element={<ProtectedRoute><ESignature /></ProtectedRoute>} />
      <Route path="/dashboard/lawyers" element={<ProtectedRoute><LawyerMarketplace /></ProtectedRoute>} />
      <Route path="/dashboard/lawyers/:id/book" element={<ProtectedRoute><BookConsultation /></ProtectedRoute>} />
      <Route path="/dashboard/bookings" element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />
      <Route path="/dashboard/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
      <Route path="/dashboard/ai" element={<ProtectedRoute><AIAssistant /></ProtectedRoute>} />
      <Route path="/dashboard/business" element={<ProtectedRoute><BusinessReg /></ProtectedRoute>} />
      <Route path="/dashboard/subscription" element={<ProtectedRoute><Subscription /></ProtectedRoute>} />
      <Route path="/dashboard/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />

      {/* Lawyer */}
      <Route path="/lawyer" element={<ProtectedRoute roles={['lawyer', 'admin']}><LawyerDashboard /></ProtectedRoute>} />
      <Route path="/lawyer/bookings" element={<ProtectedRoute roles={['lawyer', 'admin']}><LawyerBookings /></ProtectedRoute>} />
      <Route path="/lawyer/clients" element={<ProtectedRoute roles={['lawyer', 'admin']}><LawyerClients /></ProtectedRoute>} />
      <Route path="/lawyer/setup" element={<ProtectedRoute roles={['lawyer']}><LawyerSetup /></ProtectedRoute>} />

      {/* Admin */}
      <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><AdminUsers /></ProtectedRoute>} />
      <Route path="/admin/lawyers" element={<ProtectedRoute roles={['admin']}><AdminLawyers /></ProtectedRoute>} />
      <Route path="/admin/documents" element={<ProtectedRoute roles={['admin']}><AdminDocuments /></ProtectedRoute>} />
      <Route path="/admin/templates" element={<ProtectedRoute roles={['admin']}><AdminTemplates /></ProtectedRoute>} />
      <Route path="/admin/payments" element={<ProtectedRoute roles={['admin']}><AdminPayments /></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </Suspense>
);

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster position="top-right" toastOptions={{ className: 'toast', duration: 4000 }} />
      </AuthProvider>
    </BrowserRouter>
  );
}
