import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const UserMenu = ({ user, logout }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef();
  const navigate = useNavigate();
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);
  const initials = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase();
  const dashLink = user.role === 'admin' ? '/admin' : user.role === 'lawyer' ? '/lawyer' : '/dashboard';
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button onClick={() => setOpen(!open)} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', color: 'white' }}>
        <div className="avatar avatar-sm" style={{ fontSize: '0.7rem' }}>{initials}</div>
        <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{user.firstName}</span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {open && (
        <div style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, background: 'white', borderRadius: 12, border: '1px solid #e2d9c5', boxShadow: '0 16px 48px rgba(15,23,41,0.15)', minWidth: 200, overflow: 'hidden', zIndex: 999 }}>
          <div style={{ padding: '16px', borderBottom: '1px solid #e2d9c5', background: '#faf8f3' }}>
            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f1729' }}>{user.firstName} {user.lastName}</div>
            <div style={{ fontSize: '0.75rem', color: '#718096', marginTop: 2 }}>{user.email}</div>
            <span className="badge badge-gold" style={{ marginTop: 6 }}>{user.subscription?.plan || 'free'} plan</span>
          </div>
          {[
            { label: 'Dashboard', path: dashLink },
            { label: 'Documents', path: '/dashboard/documents' },
            { label: 'Settings', path: '/dashboard/settings' },
            { label: 'Subscription', path: '/dashboard/subscription' },
          ].map(item => (
            <Link key={item.path} to={item.path} onClick={() => setOpen(false)} style={{ display: 'block', padding: '10px 16px', fontSize: '0.875rem', color: '#2d3748', textDecoration: 'none', transition: '0.15s' }}
              onMouseEnter={e => e.target.style.background = '#faf8f3'}
              onMouseLeave={e => e.target.style.background = 'transparent'}>
              {item.label}
            </Link>
          ))}
          <div style={{ borderTop: '1px solid #e2d9c5' }}>
            <button onClick={() => { logout(); setOpen(false); navigate('/'); }} style={{ width: '100%', padding: '10px 16px', fontSize: '0.875rem', color: '#c53030', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}>
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">LEX<span>OVA</span></Link>
        <div className="navbar-nav" style={{ display: 'flex' }}>
          {['/', '/pricing', '/lawyers'].map((path, i) => (
            <NavLink key={path} to={path} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              {['Home', 'Pricing', 'Find a Lawyer'][i]}
            </NavLink>
          ))}
          {user && (
            <NavLink to={user.role === 'admin' ? '/admin' : user.role === 'lawyer' ? '/lawyer' : '/dashboard'}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>Dashboard</NavLink>
          )}
        </div>
        <div className="navbar-actions">
          {user ? (
            <UserMenu user={user} logout={logout} />
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost" style={{ color: 'rgba(255,255,255,0.8)' }}>Sign in</Link>
              <Link to="/register" className="btn btn-primary">Get Started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
