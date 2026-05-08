import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/shared/DashboardLayout';
import { adminAPI } from '../../utils/api';
import toast from 'react-hot-toast';

/* ─── SHARED TABLE WRAPPER ─── */
const AdminTable = ({ title, columns, rows, actions, loading, search, onSearch, extra }) => (
  <DashboardLayout title={title}>
    <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
      {onSearch && (
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#718096" strokeWidth="2" style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }}><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          <input className="form-control" placeholder={`Search ${title.toLowerCase()}…`} value={search} onChange={e => onSearch(e.target.value)} style={{ paddingLeft: 40 }} />
        </div>
      )}
      {extra}
    </div>
    {loading ? (
      <div>{[1,2,3,4,5].map(i => <div key={i} className="skeleton" style={{ height: 52, borderRadius: 8, marginBottom: 8 }} />)}</div>
    ) : (
      <div className="table-container">
        <table>
          <thead><tr>{columns.map(c => <th key={c}>{c}</th>)}</tr></thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={columns.length} style={{ textAlign: 'center', color: '#718096', padding: 40 }}>No records found</td></tr>
            ) : rows.map((row, i) => (
              <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </DashboardLayout>
);

/* ─── ADMIN USERS ─── */
export function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const load = () => {
    setLoading(true);
    adminAPI.getUsers({ search, role: roleFilter, limit: 50 })
      .then(({ data }) => setUsers(data.data.users || []))
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, [search, roleFilter]);

  const toggleBlock = async (user) => {
    try {
      await adminAPI.blockUser(user._id, !user.isBlocked);
      toast.success(`User ${user.isBlocked ? 'unblocked' : 'blocked'}`);
      load();
    } catch { toast.error('Action failed'); }
  };

  const rows = users.map(u => [
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#0f1729', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#c8a96e', fontSize: '0.7rem', fontWeight: 700, flexShrink: 0 }}>{u.firstName?.[0]}{u.lastName?.[0]}</div>
      <div><div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{u.firstName} {u.lastName}</div><div style={{ fontSize: '0.75rem', color: '#718096' }}>{u.email}</div></div>
    </div>,
    <span className={`badge ${u.role === 'admin' ? 'badge-danger' : u.role === 'lawyer' ? 'badge-gold' : 'badge-info'}`} style={{ textTransform: 'capitalize' }}>{u.role}</span>,
    <span className={`badge ${u.subscription?.plan === 'free' ? 'badge-muted' : 'badge-success'}`} style={{ textTransform: 'capitalize' }}>{u.subscription?.plan || 'free'}</span>,
    new Date(u.createdAt).toLocaleDateString(),
    <span className={`badge ${u.emailVerified ? 'badge-success' : 'badge-warning'}`}>{u.emailVerified ? '✓ Verified' : 'Pending'}</span>,
    <div style={{ display: 'flex', gap: 6 }}>
      <button onClick={() => toggleBlock(u)} className={`btn btn-sm ${u.isBlocked ? 'btn-success' : 'btn-danger'}`} style={{ padding: '4px 10px', fontSize: '0.75rem' }}>{u.isBlocked ? 'Unblock' : 'Block'}</button>
    </div>
  ]);

  return <AdminTable title="Users" columns={['User','Role','Plan','Joined','Verified','Actions']} rows={rows} loading={loading} search={search} onSearch={setSearch}
    extra={<select className="form-control" style={{ width: 140 }} value={roleFilter} onChange={e => setRoleFilter(e.target.value)}><option value="">All Roles</option><option value="client">Client</option><option value="lawyer">Lawyer</option><option value="admin">Admin</option></select>} />;
}

/* ─── ADMIN LAWYERS ─── */
export function AdminLawyers() {
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Mock data
  useEffect(() => {
    setTimeout(() => {
      setLawyers([
        { _id: 'l1', user: { firstName: 'Sarah', lastName: 'Mitchell', email: 'sarah@law.com' }, barState: 'CA', barNumber: 'CA123456', specializations: ['business-law'], rating: 4.9, licenseVerified: true, hourlyRate: 250, completedCases: 340 },
        { _id: 'l2', user: { firstName: 'Tom', lastName: 'Brown', email: 'tom@law.com' }, barState: 'CA', barNumber: 'CA789012', specializations: ['family-law'], rating: 0, licenseVerified: false, hourlyRate: 180, completedCases: 0 },
        { _id: 'l3', user: { firstName: 'Lisa', lastName: 'Park', email: 'lisa@law.com' }, barState: 'NY', barNumber: 'NY345678', specializations: ['estate-planning'], rating: 0, licenseVerified: false, hourlyRate: 200, completedCases: 0 },
      ]);
      setLoading(false);
    }, 400);
  }, []);

  const verify = async (id, verified) => {
    try {
      await adminAPI.verifyLawyer(id, { verified, reason: verified ? '' : 'Does not meet bar requirements' });
      setLawyers(prev => prev.map(l => l._id === id ? { ...l, licenseVerified: verified } : l));
      toast.success(verified ? 'Lawyer approved!' : 'Lawyer rejected');
    } catch { toast.error('Action failed'); }
  };

  const filtered = lawyers.filter(l => !search || `${l.user.firstName} ${l.user.lastName} ${l.user.email}`.toLowerCase().includes(search.toLowerCase()));
  const rows = filtered.map(l => [
    <div><div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{l.user.firstName} {l.user.lastName}</div><div style={{ fontSize: '0.75rem', color: '#718096' }}>{l.user.email}</div></div>,
    `${l.barState} · ${l.barNumber}`,
    l.specializations.map(s => s.replace(/-/g,' ')).join(', '),
    l.rating > 0 ? `⭐ ${l.rating}` : '—',
    `$${l.hourlyRate}/hr`,
    <span className={`badge ${l.licenseVerified ? 'badge-success' : 'badge-warning'}`}>{l.licenseVerified ? '✓ Verified' : 'Pending'}</span>,
    !l.licenseVerified ? (
      <div style={{ display: 'flex', gap: 6 }}>
        <button onClick={() => verify(l._id, true)} className="btn btn-success btn-sm" style={{ padding: '4px 10px', fontSize: '0.75rem' }}>Approve</button>
        <button onClick={() => verify(l._id, false)} className="btn btn-danger btn-sm" style={{ padding: '4px 10px', fontSize: '0.75rem' }}>Reject</button>
      </div>
    ) : <button className="btn btn-ghost btn-sm" style={{ fontSize: '0.75rem' }}>View</button>
  ]);

  return <AdminTable title="Lawyers" columns={['Lawyer','Bar Info','Specializations','Rating','Rate','Status','Actions']} rows={rows} loading={loading} search={search} onSearch={setSearch} />;
}

/* ─── ADMIN DOCUMENTS ─── */
export function AdminDocuments() {
  const [docs] = useState([
    { title: 'LLC Operating Agreement', owner: 'Alice Wang', status: 'completed', category: 'business', createdAt: new Date(Date.now()-86400000) },
    { title: 'Residential Lease', owner: 'Bob Miller', status: 'pending-signature', category: 'real-estate', createdAt: new Date(Date.now()-172800000) },
    { title: 'NDA Agreement', owner: 'Carol Davis', status: 'draft', category: 'business', createdAt: new Date(Date.now()-259200000) },
  ]);
  const [search, setSearch] = useState('');
  const filtered = docs.filter(d => !search || d.title.toLowerCase().includes(search.toLowerCase()) || d.owner.toLowerCase().includes(search.toLowerCase()));
  const statusCls = { draft: 'badge-muted', 'pending-signature': 'badge-warning', completed: 'badge-success', declined: 'badge-danger' };
  const rows = filtered.map(d => [
    <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{d.title}</span>,
    d.owner,
    <span style={{ textTransform: 'capitalize' }}>{d.category}</span>,
    <span className={`badge ${statusCls[d.status] || 'badge-muted'}`} style={{ textTransform: 'capitalize' }}>{d.status?.replace(/-/g,' ')}</span>,
    new Date(d.createdAt).toLocaleDateString(),
    <button className="btn btn-ghost btn-sm" style={{ fontSize: '0.75rem' }}>View</button>
  ]);
  return <AdminTable title="Documents" columns={['Title','Owner','Category','Status','Created','Actions']} rows={rows} loading={false} search={search} onSearch={setSearch} />;
}

/* ─── ADMIN TEMPLATES ─── */
export function AdminTemplates() {
  const [templates] = useState([
    { name: 'LLC Operating Agreement', category: 'business', requiredPlan: 'free', usageCount: 4821, isActive: true, version: '1.2' },
    { name: 'NDA Agreement', category: 'business', requiredPlan: 'free', usageCount: 8240, isActive: true, version: '1.1' },
    { name: 'Residential Lease', category: 'real-estate', requiredPlan: 'free', usageCount: 6103, isActive: true, version: '2.0' },
    { name: 'Last Will & Testament', category: 'estate-planning', requiredPlan: 'basic', usageCount: 3210, isActive: true, version: '1.3' },
    { name: 'Shareholder Agreement', category: 'business', requiredPlan: 'pro', usageCount: 1230, isActive: false, version: '1.0' },
  ]);
  const [search, setSearch] = useState('');
  const filtered = templates.filter(t => !search || t.name.toLowerCase().includes(search.toLowerCase()));
  const rows = filtered.map(t => [
    <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{t.name}</span>,
    <span style={{ textTransform: 'capitalize' }}>{t.category}</span>,
    <span className={`badge ${t.requiredPlan === 'free' ? 'badge-success' : t.requiredPlan === 'basic' ? 'badge-info' : 'badge-gold'}`}>{t.requiredPlan}</span>,
    t.usageCount.toLocaleString(),
    `v${t.version}`,
    <span className={`badge ${t.isActive ? 'badge-success' : 'badge-muted'}`}>{t.isActive ? 'Active' : 'Inactive'}</span>,
    <div style={{ display: 'flex', gap: 6 }}>
      <button className="btn btn-ghost btn-sm" style={{ fontSize: '0.75rem' }}>Edit</button>
      <button className="btn btn-ghost btn-sm" style={{ fontSize: '0.75rem', color: '#c53030' }}>{t.isActive ? 'Deactivate' : 'Activate'}</button>
    </div>
  ]);
  return <AdminTable title="Templates" columns={['Template','Category','Plan','Usage','Version','Status','Actions']} rows={rows} loading={false} search={search} onSearch={setSearch}
    extra={<button className="btn btn-primary btn-sm">+ Add Template</button>} />;
}

/* ─── ADMIN PAYMENTS ─── */
export function AdminPayments() {
  const [payments] = useState([
    { user: 'Alice Wang', type: 'subscription', plan: 'pro', amount: 4999, status: 'succeeded', createdAt: new Date(Date.now()-3600000) },
    { user: 'Bob Miller', type: 'consultation', amount: 7500, status: 'succeeded', createdAt: new Date(Date.now()-86400000) },
    { user: 'Carol Davis', type: 'subscription', plan: 'basic', amount: 1999, status: 'succeeded', createdAt: new Date(Date.now()-172800000) },
    { user: 'Dan Smith', type: 'subscription', plan: 'pro', amount: 4999, status: 'failed', createdAt: new Date(Date.now()-259200000) },
  ]);
  const totalRevenue = payments.filter(p => p.status === 'succeeded').reduce((sum, p) => sum + p.amount, 0);
  const rows = payments.map(p => [
    p.user,
    <span style={{ textTransform: 'capitalize' }}>{p.type}</span>,
    p.plan ? <span className="badge badge-gold" style={{ textTransform: 'capitalize' }}>{p.plan}</span> : '—',
    <span style={{ fontWeight: 700, fontFamily: 'Playfair Display,serif' }}>${(p.amount/100).toFixed(2)}</span>,
    <span className={`badge ${p.status === 'succeeded' ? 'badge-success' : p.status === 'failed' ? 'badge-danger' : 'badge-warning'}`}>{p.status}</span>,
    new Date(p.createdAt).toLocaleDateString(),
    <button className="btn btn-ghost btn-sm" style={{ fontSize: '0.75rem' }}>Receipt</button>
  ]);
  return (
    <DashboardLayout title="Payments">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Total Revenue', value: `$${(totalRevenue/100).toFixed(2)}`, icon: '💰' },
          { label: 'Successful', value: payments.filter(p=>p.status==='succeeded').length, icon: '✅' },
          { label: 'Failed', value: payments.filter(p=>p.status==='failed').length, icon: '❌' },
        ].map(s => (
          <div key={s.label} style={{ background: 'white', border: '1px solid #e2d9c5', borderRadius: 12, padding: 20, display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ fontSize: '1.75rem' }}>{s.icon}</span>
            <div><div style={{ fontSize: '0.75rem', color: '#718096', fontWeight: 700, textTransform: 'uppercase' }}>{s.label}</div><div style={{ fontFamily: 'Playfair Display,serif', fontSize: '1.5rem', fontWeight: 800, color: '#0f1729' }}>{s.value}</div></div>
          </div>
        ))}
      </div>
      <AdminTable title="Payments" columns={['User','Type','Plan','Amount','Status','Date','Actions']} rows={rows} loading={false} />
    </DashboardLayout>
  );
}

export default AdminUsers;
