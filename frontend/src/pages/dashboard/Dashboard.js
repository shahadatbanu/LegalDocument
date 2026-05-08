import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/shared/DashboardLayout';
import { documentsAPI, bookingsAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

const StatCard = ({ label, value, icon, color, change }) => (
  <div className="stat-card">
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <div className="stat-card-label">{label}</div>
        <div className="stat-card-value">{value}</div>
        {change && <div className={`stat-card-change ${change > 0 ? 'stat-change-up' : 'stat-change-down'}`}>{change > 0 ? '↑' : '↓'} {Math.abs(change)}% this month</div>}
      </div>
      <div className="stat-icon" style={{ background: color + '20', fontSize: '1.25rem' }}>{icon}</div>
    </div>
  </div>
);

const QuickAction = ({ icon, label, desc, to, color }) => (
  <Link to={to} style={{ textDecoration: 'none' }}>
    <div style={{ background: 'white', border: '1.5px solid #e2d9c5', borderRadius: 12, padding: 20, display: 'flex', alignItems: 'center', gap: 16, cursor: 'pointer', transition: '0.2s' }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = '#c8a96e'; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(200,169,110,0.15)'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2d9c5'; e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}>
      <div style={{ width: 48, height: 48, borderRadius: 12, background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', flexShrink: 0 }}>{icon}</div>
      <div>
        <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f1729' }}>{label}</div>
        <div style={{ fontSize: '0.8rem', color: '#718096', marginTop: 2 }}>{desc}</div>
      </div>
    </div>
  </Link>
);

export default function Dashboard() {
  const { user } = useAuth();
  const [docs, setDocs] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      documentsAPI.list({ limit: 5 }),
      bookingsAPI.list()
    ]).then(([docsRes, bookRes]) => {
      setDocs(docsRes.data.data.documents || []);
      setBookings(bookRes.data.data.bookings || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const plan = user?.subscription?.plan || 'free';
  const planColors = { free: '#718096', basic: '#2b6cb0', pro: '#c8a96e', enterprise: '#276749' };

  const getStatusBadge = (status) => {
    const map = { draft: 'badge-muted', 'pending-signature': 'badge-warning', completed: 'badge-success', declined: 'badge-danger', 'partially-signed': 'badge-info' };
    return map[status] || 'badge-muted';
  };

  return (
    <DashboardLayout title="Dashboard">
      {/* Welcome banner */}
      <div style={{ background: 'linear-gradient(135deg, #0f1729, #1a2744)', borderRadius: 16, padding: '28px 32px', marginBottom: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ color: 'white', margin: 0, fontSize: '1.5rem' }}>Good day, {user?.firstName}! 👋</h2>
          <p style={{ color: 'rgba(255,255,255,0.6)', marginTop: 6, fontSize: '0.875rem' }}>
            You're on the <span style={{ color: planColors[plan], fontWeight: 700, textTransform: 'capitalize' }}>{plan}</span> plan.
            {plan === 'free' && ' Upgrade to unlock unlimited documents and more.'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          {plan === 'free' && <Link to="/dashboard/subscription" className="btn btn-primary">Upgrade Plan</Link>}
          <Link to="/dashboard/documents/create" className="btn btn-secondary">+ New Document</Link>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <StatCard label="Total Documents" value={docs.length} icon="📄" color="#c8a96e" change={12} />
        <StatCard label="Pending Signatures" value={docs.filter(d => d.status === 'pending-signature').length} icon="✍️" color="#2b6cb0" />
        <StatCard label="Completed Docs" value={docs.filter(d => d.status === 'completed').length} icon="✅" color="#276749" change={8} />
        <StatCard label="Upcoming Bookings" value={bookings.filter(b => ['confirmed', 'pending'].includes(b.status)).length} icon="📅" color="#d97706" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Quick Actions */}
        <div>
          <h3 style={{ marginBottom: 16, fontSize: '1rem' }}>Quick Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <QuickAction icon="📄" label="Create New Document" desc="Start from a template or blank" to="/dashboard/documents/create" color="#f0fff4" />
            <QuickAction icon="✍️" label="Send for E-Signature" desc="Get documents signed fast" to="/dashboard/esign" color="#ebf8ff" />
            <QuickAction icon="⚖️" label="Find a Lawyer" desc="Browse verified attorneys" to="/dashboard/lawyers" color="#fffbeb" />
            <QuickAction icon="🤖" label="Ask AI Assistant" desc="Get instant legal answers" to="/dashboard/ai" color="#faf5ff" />
            <QuickAction icon="🏢" label="Register a Business" desc="Form LLC, Corp, and more" to="/dashboard/business" color="#fef2f2" />
          </div>
        </div>

        {/* Recent Documents */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ margin: 0, fontSize: '1rem' }}>Recent Documents</h3>
            <Link to="/dashboard/documents" style={{ fontSize: '0.8rem', color: '#a8883e' }}>View all →</Link>
          </div>
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 64, borderRadius: 10 }} />)}
            </div>
          ) : docs.length === 0 ? (
            <div className="empty-state" style={{ padding: 40 }}>
              <div style={{ fontSize: '2rem', marginBottom: 12 }}>📂</div>
              <p style={{ fontSize: '0.875rem' }}>No documents yet. Create your first!</p>
              <Link to="/dashboard/documents/create" className="btn btn-primary btn-sm" style={{ marginTop: 12 }}>Create Document</Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {docs.map(doc => (
                <Link key={doc._id} to={`/dashboard/documents/${doc._id}`} style={{ textDecoration: 'none' }}>
                  <div style={{ background: 'white', border: '1px solid #e2d9c5', borderRadius: 10, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12, transition: '0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = '#c8a96e'}
                    onMouseLeave={e => e.currentTarget.style.borderColor = '#e2d9c5'}>
                    <div style={{ fontSize: '1.5rem' }}>📄</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.875rem', color: '#0f1729', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{doc.title}</div>
                      <div style={{ fontSize: '0.75rem', color: '#718096', marginTop: 2 }}>{new Date(doc.updatedAt).toLocaleDateString()}</div>
                    </div>
                    <span className={`badge ${getStatusBadge(doc.status)}`} style={{ textTransform: 'capitalize', whiteSpace: 'nowrap' }}>{doc.status?.replace(/-/g, ' ')}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Upcoming bookings */}
      {bookings.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ margin: 0, fontSize: '1rem' }}>Upcoming Consultations</h3>
            <Link to="/dashboard/bookings" style={{ fontSize: '0.8rem', color: '#a8883e' }}>View all →</Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {bookings.filter(b => ['pending', 'confirmed'].includes(b.status)).slice(0, 3).map(b => (
              <div key={b._id} style={{ background: 'white', border: '1px solid #e2d9c5', borderRadius: 12, padding: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                  <div className="avatar avatar-sm">{(b.lawyer?.firstName?.[0] || 'L')}</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem', color: '#0f1729' }}>
                      {b.lawyer?.firstName} {b.lawyer?.lastName}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#718096' }}>{b.type?.replace(/-/g, ' ')}</div>
                  </div>
                </div>
                <div style={{ fontSize: '0.8rem', color: '#718096' }}>📅 {new Date(b.scheduledAt).toLocaleString()}</div>
                <div style={{ fontSize: '0.8rem', color: '#718096', marginTop: 4 }}>📞 {b.mode}</div>
                <span className={`badge ${b.status === 'confirmed' ? 'badge-success' : 'badge-warning'}`} style={{ marginTop: 10 }}>{b.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
