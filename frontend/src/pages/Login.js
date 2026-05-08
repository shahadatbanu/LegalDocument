import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const AuthLayout = ({ children, title, subtitle }) => (
  <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
    <div style={{ background: 'linear-gradient(135deg, #0f1729 0%, #1a2744 100%)', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '60px', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 60% at 30% 50%, rgba(200,169,110,0.08) 0%, transparent 70%)' }} />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <Link to="/" style={{ fontFamily: 'Playfair Display, serif', fontSize: '2rem', fontWeight: 800, color: '#c8a96e', textDecoration: 'none' }}>LEX<span style={{ color: 'white' }}>OVA</span></Link>
        <h2 style={{ color: 'white', marginTop: 48, fontSize: '2rem' }}>Your Legal Platform, Simplified</h2>
        <p style={{ color: 'rgba(255,255,255,0.6)', marginTop: 16, lineHeight: 1.7 }}>500+ legal templates, AI assistance, e-signatures, and verified attorneys — all in one place.</p>
        <div style={{ marginTop: 48, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {['✅ Create legal documents in minutes', '✅ E-sign with full audit trails', '✅ Connect with verified lawyers', '✅ AI-powered legal guidance'].map(f => (
            <div key={f} style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.9rem' }}>{f}</div>
          ))}
        </div>
      </div>
    </div>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 48px', background: '#faf8f3' }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        <h1 style={{ marginBottom: 8, fontSize: '1.75rem' }}>{title}</h1>
        <p style={{ color: '#718096', marginBottom: 32 }}>{subtitle}</p>
        {children}
      </div>
    </div>
  </div>
);

export function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.firstName}!`);
      navigate(user.role === 'admin' ? '/admin' : user.role === 'lawyer' ? '/lawyer' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <AuthLayout title="Sign in to Lexova" subtitle="Welcome back! Enter your credentials to continue.">
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Email address</label>
          <input className="form-control" type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
        </div>
        <div className="form-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <label className="form-label" style={{ marginBottom: 0 }}>Password</label>
            <Link to="/forgot-password" style={{ fontSize: '0.8rem', color: '#a8883e' }}>Forgot password?</Link>
          </div>
          <input className="form-control" type="password" placeholder="Enter your password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
        </div>
        <button type="submit" className={`btn btn-primary btn-full btn-lg ${loading ? 'btn-loading' : ''}`} disabled={loading}>
          {!loading && 'Sign In'}
        </button>
      </form>
      <div style={{ textAlign: 'center', marginTop: 24, fontSize: '0.875rem', color: '#718096' }}>
        Don't have an account? <Link to="/register" style={{ color: '#a8883e', fontWeight: 600 }}>Create one free</Link>
      </div>
      <div style={{ marginTop: 24, padding: 16, background: '#f0ece0', borderRadius: 8, fontSize: '0.8rem', color: '#718096' }}>
        <strong>Demo accounts:</strong><br />
        Admin: admin@lexova.com / Admin123!<br />
        Client: client@test.com / Test1234!
      </div>
    </AuthLayout>
  );
}

export function Register() {
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', confirmPassword: '', role: 'client' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (form.password.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    setLoading(true);
    try {
      const user = await register(form);
      toast.success('Account created! Welcome to Lexova.');
      navigate(user.role === 'lawyer' ? '/lawyer/setup' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Join 50,000+ people who trust Lexova for their legal needs.">
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">First Name</label>
            <input className="form-control" placeholder="John" value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Last Name</label>
            <input className="form-control" placeholder="Doe" value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} required />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Email</label>
          <input className="form-control" type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
        </div>
        <div className="form-group">
          <label className="form-label">I am a</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {[{ value: 'client', label: '👤 Individual / Business', desc: 'Need legal help' }, { value: 'lawyer', label: '⚖️ Attorney / Lawyer', desc: 'Offer legal services' }].map(r => (
              <div key={r.value} onClick={() => setForm({ ...form, role: r.value })} style={{ border: `2px solid ${form.role === r.value ? '#c8a96e' : '#e2d9c5'}`, borderRadius: 8, padding: 12, cursor: 'pointer', background: form.role === r.value ? 'rgba(200,169,110,0.05)' : 'white', transition: '0.2s' }}>
                <div style={{ fontWeight: 600, fontSize: '0.875rem', color: '#0f1729' }}>{r.label}</div>
                <div style={{ fontSize: '0.75rem', color: '#718096', marginTop: 2 }}>{r.desc}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <input className="form-control" type="password" placeholder="At least 8 characters" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
        </div>
        <div className="form-group">
          <label className="form-label">Confirm Password</label>
          <input className="form-control" type="password" placeholder="Repeat password" value={form.confirmPassword} onChange={e => setForm({ ...form, confirmPassword: e.target.value })} required />
        </div>
        <button type="submit" className={`btn btn-primary btn-full btn-lg ${loading ? 'btn-loading' : ''}`} disabled={loading}>
          {!loading && 'Create Free Account'}
        </button>
      </form>
      <p style={{ fontSize: '0.75rem', color: '#a0aec0', textAlign: 'center', marginTop: 16 }}>
        By signing up, you agree to our Terms of Service and Privacy Policy.
      </p>
      <div style={{ textAlign: 'center', marginTop: 12, fontSize: '0.875rem' }}>
        Already have an account? <Link to="/login" style={{ color: '#a8883e', fontWeight: 600 }}>Sign in</Link>
      </div>
    </AuthLayout>
  );
}

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const { authAPI } = require('../utils/api');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authAPI.forgotPassword({ email });
      setSent(true);
    } catch { toast.error('Failed to send reset email'); }
    finally { setLoading(false); }
  };

  return (
    <AuthLayout title="Reset your password" subtitle="Enter your email and we'll send you a reset link.">
      {sent ? (
        <div style={{ textAlign: 'center', padding: 24 }}>
          <div style={{ fontSize: '3rem', marginBottom: 16 }}>📧</div>
          <h3>Check your email</h3>
          <p style={{ marginTop: 8 }}>We sent a reset link to <strong>{email}</strong></p>
          <Link to="/login" className="btn btn-primary btn-full" style={{ marginTop: 24 }}>Back to Sign In</Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email address</label>
            <input className="form-control" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <button type="submit" className={`btn btn-primary btn-full btn-lg ${loading ? 'btn-loading' : ''}`} disabled={loading}>{!loading && 'Send Reset Link'}</button>
          <Link to="/login" style={{ display: 'block', textAlign: 'center', marginTop: 16, color: '#718096', fontSize: '0.875rem' }}>← Back to Sign In</Link>
        </form>
      )}
    </AuthLayout>
  );
}

export default Login;
