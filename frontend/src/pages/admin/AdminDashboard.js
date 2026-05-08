import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/shared/DashboardLayout';
import { adminAPI } from '../../utils/api';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const MOCK_STATS = {
  stats: { totalUsers: 12847, totalLawyers: 1243, totalDocuments: 58320, totalBookings: 9841, totalRevenue: 284500000, monthlyRevenue: 24800000 },
  recentUsers: [
    { firstName: 'Alice', lastName: 'Wang', email: 'alice@email.com', role: 'client', createdAt: new Date(Date.now() - 3600000) },
    { firstName: 'Bob', lastName: 'Miller', email: 'bob@email.com', role: 'lawyer', createdAt: new Date(Date.now() - 7200000) },
    { firstName: 'Carol', lastName: 'Davis', email: 'carol@email.com', role: 'client', createdAt: new Date(Date.now() - 86400000) },
    { firstName: 'Dan', lastName: 'Smith', email: 'dan@email.com', role: 'client', createdAt: new Date(Date.now() - 172800000) },
  ],
  pendingLawyers: [
    { _id: 'pl1', user: { firstName: 'Tom', lastName: 'Brown', email: 'tom@law.com' }, barState: 'CA', specializations: ['business-law'] },
    { _id: 'pl2', user: { firstName: 'Lisa', lastName: 'Park', email: 'lisa@law.com' }, barState: 'NY', specializations: ['family-law'] },
  ],
  userGrowth: [
    { _id: { month: 1 }, count: 820 }, { _id: { month: 2 }, count: 932 }, { _id: { month: 3 }, count: 1101 },
    { _id: { month: 4 }, count: 1290 }, { _id: { month: 5 }, count: 1340 }, { _id: { month: 6 }, count: 1500 },
    { _id: { month: 7 }, count: 1420 }, { _id: { month: 8 }, count: 1600 }, { _id: { month: 9 }, count: 1750 },
    { _id: { month: 10 }, count: 1980 }, { _id: { month: 11 }, count: 2100 }, { _id: { month: 12 }, count: 2210 },
  ],
};
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function AdminDashboard() {
  const [data, setData] = useState(MOCK_STATS);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    adminAPI.getDashboard().then(({ data: res }) => setData(res.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const { stats, recentUsers, pendingLawyers, userGrowth } = data;
  const chartData = userGrowth.map(d => ({ month: MONTHS[(d._id?.month || 1) - 1], users: d.count }));
  const revenueData = MONTHS.map((m, i) => ({ month: m, revenue: Math.round(Math.random() * 3000000 + 1500000) }));

  const StatCard = ({ label, value, icon, sub, color }) => (
    <div style={{ background: 'white', border: '1px solid #e2d9c5', borderRadius: 14, padding: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#718096', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>{label}</div>
        <div style={{ fontFamily: 'Playfair Display,serif', fontSize: '2rem', fontWeight: 800, color: '#0f1729' }}>{value}</div>
        {sub && <div style={{ fontSize: '0.78rem', color: '#276749', fontWeight: 600, marginTop: 6 }}>{sub}</div>}
      </div>
      <div style={{ width: 48, height: 48, borderRadius: 12, background: color + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>{icon}</div>
    </div>
  );

  return (
    <DashboardLayout title="Admin Dashboard">
      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px,1fr))', gap: 18, marginBottom: 28 }}>
        <StatCard label="Total Users" value={stats.totalUsers.toLocaleString()} icon="👥" sub="↑ 12% this month" color="#2b6cb0" />
        <StatCard label="Verified Lawyers" value={stats.totalLawyers.toLocaleString()} icon="⚖️" sub="↑ 8% this month" color="#276749" />
        <StatCard label="Total Documents" value={stats.totalDocuments.toLocaleString()} icon="📄" sub="↑ 15% this month" color="#c8a96e" />
        <StatCard label="Total Bookings" value={stats.totalBookings.toLocaleString()} icon="📅" sub="↑ 22% this month" color="#d97706" />
        <StatCard label="Total Revenue" value={`$${(stats.totalRevenue/100/1000000).toFixed(2)}M`} icon="💰" sub="All time" color="#276749" />
        <StatCard label="Monthly Revenue" value={`$${(stats.monthlyRevenue/100/1000).toFixed(0)}K`} icon="📈" sub="↑ 18% vs last month" color="#c8a96e" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        {/* User Growth Chart */}
        <div style={{ background: 'white', border: '1px solid #e2d9c5', borderRadius: 16, padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
            <h3 style={{ margin: 0, fontSize: '0.95rem' }}>User Growth</h3>
            <span style={{ fontSize: '0.8rem', color: '#718096' }}>Last 12 months</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
              <defs><linearGradient id="ugGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#c8a96e" stopOpacity={0.3}/><stop offset="95%" stopColor="#c8a96e" stopOpacity={0}/></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0ece0" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#718096' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#718096' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2d9c5', fontSize: 12 }} />
              <Area type="monotone" dataKey="users" stroke="#c8a96e" strokeWidth={2} fill="url(#ugGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue Chart */}
        <div style={{ background: 'white', border: '1px solid #e2d9c5', borderRadius: 16, padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
            <h3 style={{ margin: 0, fontSize: '0.95rem' }}>Monthly Revenue</h3>
            <span style={{ fontSize: '0.8rem', color: '#718096' }}>2025</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0ece0" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#718096' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#718096' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}K`} />
              <Tooltip formatter={v => [`$${(v/1000).toFixed(1)}K`, 'Revenue']} contentStyle={{ borderRadius: 8, border: '1px solid #e2d9c5', fontSize: 12 }} />
              <Bar dataKey="revenue" fill="#0f1729" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Recent Users */}
        <div style={{ background: 'white', border: '1px solid #e2d9c5', borderRadius: 16, overflow: 'hidden' }}>
          <div style={{ padding: '18px 24px', borderBottom: '1px solid #e2d9c5', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: '0.95rem' }}>Recent Signups</h3>
            <Link to="/admin/users" style={{ fontSize: '0.8rem', color: '#a8883e', textDecoration: 'none' }}>View all →</Link>
          </div>
          <div>
            {recentUsers.map((u, i) => (
              <div key={i} style={{ padding: '14px 24px', borderBottom: i < recentUsers.length - 1 ? '1px solid #f7f3ee' : 'none', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#0f1729', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#c8a96e', fontSize: '0.8rem', fontWeight: 700, flexShrink: 0 }}>{u.firstName[0]}{u.lastName[0]}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem', color: '#0f1729' }}>{u.firstName} {u.lastName}</div>
                  <div style={{ fontSize: '0.75rem', color: '#718096' }}>{u.email}</div>
                </div>
                <div>
                  <span className={`badge ${u.role === 'lawyer' ? 'badge-gold' : 'badge-info'}`} style={{ textTransform: 'capitalize', fontSize: '0.7rem' }}>{u.role}</span>
                  <div style={{ fontSize: '0.7rem', color: '#a0aec0', marginTop: 4, textAlign: 'right' }}>{new Date(u.createdAt).toLocaleDateString()}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pending Lawyer Verifications */}
        <div style={{ background: 'white', border: '1px solid #e2d9c5', borderRadius: 16, overflow: 'hidden' }}>
          <div style={{ padding: '18px 24px', borderBottom: '1px solid #e2d9c5', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: '0.95rem' }}>Pending Verifications</h3>
            <Link to="/admin/lawyers" style={{ fontSize: '0.8rem', color: '#a8883e', textDecoration: 'none' }}>View all →</Link>
          </div>
          {pendingLawyers.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: '#718096', fontSize: '0.875rem' }}>✅ All lawyers verified</div>
          ) : pendingLawyers.map((l, i) => (
            <div key={l._id} style={{ padding: '14px 24px', borderBottom: i < pendingLawyers.length - 1 ? '1px solid #f7f3ee' : 'none', display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#f0ece0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', flexShrink: 0 }}>⚖️</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '0.875rem', color: '#0f1729' }}>{l.user.firstName} {l.user.lastName}</div>
                <div style={{ fontSize: '0.75rem', color: '#718096' }}>{l.barState} · {l.user.email}</div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button onClick={() => adminAPI.verifyLawyer(l._id, { verified: true }).then(() => setData(d => ({ ...d, pendingLawyers: d.pendingLawyers.filter(pl => pl._id !== l._id) })))} className="btn btn-success btn-sm" style={{ padding: '4px 10px', fontSize: '0.75rem' }}>✓ Approve</button>
                <button onClick={() => adminAPI.verifyLawyer(l._id, { verified: false, reason: 'Does not meet requirements' }).then(() => setData(d => ({ ...d, pendingLawyers: d.pendingLawyers.filter(pl => pl._id !== l._id) })))} className="btn btn-danger btn-sm" style={{ padding: '4px 10px', fontSize: '0.75rem' }}>✗ Reject</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick links */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px,1fr))', gap: 14, marginTop: 24 }}>
        {[
          { label: 'Manage Users', path: '/admin/users', icon: '👥' },
          { label: 'Manage Lawyers', path: '/admin/lawyers', icon: '⚖️' },
          { label: 'All Documents', path: '/admin/documents', icon: '📄' },
          { label: 'Templates', path: '/admin/templates', icon: '📋' },
          { label: 'Payments', path: '/admin/payments', icon: '💳' },
        ].map(link => (
          <Link key={link.path} to={link.path} style={{ textDecoration: 'none', background: 'white', border: '1px solid #e2d9c5', borderRadius: 12, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12, transition: '0.2s' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = '#c8a96e'; e.currentTarget.style.background = 'rgba(200,169,110,0.05)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2d9c5'; e.currentTarget.style.background = 'white'; }}>
            <span style={{ fontSize: '1.25rem' }}>{link.icon}</span>
            <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0f1729' }}>{link.label}</span>
          </Link>
        ))}
      </div>
    </DashboardLayout>
  );
}
