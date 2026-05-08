import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/shared/DashboardLayout';
import { bookingsAPI } from '../../utils/api';
import toast from 'react-hot-toast';

const STATUS_CFG = { pending: { cls: 'badge-warning', label: 'Pending' }, confirmed: { cls: 'badge-success', label: 'Confirmed' }, completed: { cls: 'badge-info', label: 'Completed' }, cancelled: { cls: 'badge-danger', label: 'Cancelled' }, 'no-show': { cls: 'badge-danger', label: 'No Show' }, 'in-progress': { cls: 'badge-gold', label: 'In Progress' } };
const MODE_ICON = { video: '📹', phone: '📞', 'in-person': '🏢' };

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('upcoming');

  useEffect(() => {
    bookingsAPI.list().then(({ data }) => setBookings(data.data.bookings || []))
      .catch(() => toast.error('Failed to load bookings'))
      .finally(() => setLoading(false));
  }, []);

  const now = new Date();
  const upcoming = bookings.filter(b => new Date(b.scheduledAt) > now && ['pending', 'confirmed'].includes(b.status));
  const past = bookings.filter(b => new Date(b.scheduledAt) <= now || ['completed', 'cancelled', 'no-show'].includes(b.status));
  const current = tab === 'upcoming' ? upcoming : past;

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await bookingsAPI.updateStatus(id, 'cancelled');
      setBookings(prev => prev.map(b => b._id === id ? { ...b, status: 'cancelled' } : b));
      toast.success('Booking cancelled');
    } catch { toast.error('Cancel failed'); }
  };

  return (
    <DashboardLayout title="My Bookings">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div className="tab-nav" style={{ marginBottom: 0 }}>
          <button className={`tab-btn ${tab === 'upcoming' ? 'active' : ''}`} onClick={() => setTab('upcoming')}>Upcoming ({upcoming.length})</button>
          <button className={`tab-btn ${tab === 'past' ? 'active' : ''}`} onClick={() => setTab('past')}>Past ({past.length})</button>
        </div>
        <Link to="/dashboard/lawyers" className="btn btn-primary btn-sm">+ Book Consultation</Link>
      </div>

      {loading ? (
        <div>{[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 140, borderRadius: 14, marginBottom: 16 }} />)}</div>
      ) : current.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon" style={{ fontSize: '2rem' }}>📅</div>
          <h3>No {tab} consultations</h3>
          <p>Book a consultation with a verified attorney to get started.</p>
          <Link to="/dashboard/lawyers" className="btn btn-primary" style={{ marginTop: 16 }}>Find a Lawyer</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {current.map(b => (
            <div key={b._id} style={{ background: 'white', border: '1px solid #e2d9c5', borderRadius: 16, padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                  <div style={{ width: 52, height: 52, borderRadius: 12, background: '#f0ece0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>
                    {MODE_ICON[b.mode] || '📅'}
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1rem', margin: 0 }}>{b.subject}</h3>
                    <div style={{ fontSize: '0.8rem', color: '#718096', marginTop: 4 }}>
                      with <strong>{b.lawyer?.firstName} {b.lawyer?.lastName}</strong>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#718096', marginTop: 2 }}>
                      📅 {new Date(b.scheduledAt).toLocaleString()} · {b.mode} · {b.duration || 60} min
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span className={`badge ${STATUS_CFG[b.status]?.cls || 'badge-muted'}`}>{STATUS_CFG[b.status]?.label}</span>
                  {b.payment?.amount && <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0f1729', marginTop: 8 }}>${b.payment.amount}</div>}
                </div>
              </div>
              {b.meetingUrl && b.status === 'confirmed' && (
                <div style={{ marginTop: 16, padding: '12px 16px', background: '#f0fff4', borderRadius: 8, border: '1px solid #c6f6d5' }}>
                  <div style={{ fontSize: '0.8rem', color: '#276749', fontWeight: 600 }}>Meeting link ready</div>
                  <a href={b.meetingUrl} target="_blank" rel="noreferrer" style={{ fontSize: '0.8rem', color: '#2b6cb0' }}>{b.meetingUrl}</a>
                </div>
              )}
              <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                <Link to="/dashboard/messages" className="btn btn-ghost btn-sm">💬 Message</Link>
                {tab === 'upcoming' && b.status !== 'cancelled' && (
                  <button onClick={() => handleCancel(b._id)} className="btn btn-ghost btn-sm" style={{ color: '#c53030' }}>Cancel</button>
                )}
                {b.status === 'completed' && !b.review?.rating && (
                  <button className="btn btn-ghost btn-sm" style={{ color: '#c8a96e' }}>⭐ Leave Review</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
