import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/shared/DashboardLayout';
import { bookingsAPI } from '../../utils/api';
import toast from 'react-hot-toast';

const MOCK_LAWYERS = {
  l1: { firstName: 'Sarah', lastName: 'Mitchell', specializations: ['business-law','contract-law'], hourlyRate: 250, consultationFee: 75 },
  l2: { firstName: 'Marcus', lastName: 'Johnson', specializations: ['real-estate'], hourlyRate: 300, consultationFee: 100 },
  l3: { firstName: 'Priya', lastName: 'Sharma', specializations: ['estate-planning','family-law'], hourlyRate: 200, consultationFee: 50 },
  l4: { firstName: 'James', lastName: 'Chen', specializations: ['intellectual-property'], hourlyRate: 350, consultationFee: 125 },
  l5: { firstName: 'Elena', lastName: 'Rodriguez', specializations: ['immigration'], hourlyRate: 180, consultationFee: 60 },
  l6: { firstName: 'David', lastName: 'Kim', specializations: ['tax-law'], hourlyRate: 275, consultationFee: 90 },
};

const TIME_SLOTS = ['9:00 AM','10:00 AM','11:00 AM','1:00 PM','2:00 PM','3:00 PM','4:00 PM'];

export default function BookConsultation() {
  const { id } = useParams();
  const navigate = useNavigate();
  const lawyer = MOCK_LAWYERS[id] || MOCK_LAWYERS.l1;
  const [form, setForm] = useState({ date: '', time: '', type: 'consultation', mode: 'video', subject: '', description: '' });
  const [loading, setLoading] = useState(false);

  const handleBook = async () => {
    if (!form.date || !form.time || !form.subject) { toast.error('Please fill all required fields'); return; }
    setLoading(true);
    const scheduledAt = new Date(`${form.date} ${form.time}`);
    try {
      await bookingsAPI.create({ lawyer: id, scheduledAt, type: form.type, mode: form.mode, subject: form.subject, description: form.description, payment: { amount: lawyer.consultationFee } });
      toast.success('Booking confirmed!');
      navigate('/dashboard/bookings');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally { setLoading(false); }
  };

  const minDate = new Date(); minDate.setDate(minDate.getDate() + 1);
  const initials = `${lawyer.firstName[0]}${lawyer.lastName[0]}`;

  return (
    <DashboardLayout title="Book Consultation">
      <button onClick={() => navigate('/dashboard/lawyers')} className="btn btn-ghost btn-sm" style={{ marginBottom: 20 }}>← Back to Lawyers</button>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 24, alignItems: 'start' }}>
        <div style={{ background: 'white', borderRadius: 16, border: '1px solid #e2d9c5', padding: 32 }}>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 28, paddingBottom: 24, borderBottom: '1px solid #e2d9c5' }}>
            <div className="avatar avatar-lg">{initials}</div>
            <div>
              <h2 style={{ fontSize: '1.25rem', margin: 0 }}>{lawyer.firstName} {lawyer.lastName}</h2>
              <div style={{ fontSize: '0.8rem', color: '#718096', marginTop: 4 }}>{lawyer.specializations.map(s => s.replace(/-/g,' ')).join(', ')}</div>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div className="form-group">
              <label className="form-label">Consultation Type</label>
              <select className="form-control" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                <option value="consultation">Initial Consultation</option>
                <option value="document-review">Document Review</option>
                <option value="follow-up">Follow-up Session</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Meeting Mode</label>
              <select className="form-control" value={form.mode} onChange={e => setForm(f => ({ ...f, mode: e.target.value }))}>
                <option value="video">Video Call</option>
                <option value="phone">Phone Call</option>
                <option value="in-person">In Person</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Select Date <span style={{ color: '#c53030' }}>*</span></label>
              <input type="date" className="form-control" min={minDate.toISOString().split('T')[0]} value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Select Time <span style={{ color: '#c53030' }}>*</span></label>
              <select className="form-control" value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))}>
                <option value="">Choose a time</option>
                {TIME_SLOTS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Subject / Legal Matter <span style={{ color: '#c53030' }}>*</span></label>
            <input className="form-control" placeholder="e.g., LLC formation, contract review, estate planning…" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Details (optional)</label>
            <textarea className="form-control" rows={4} placeholder="Briefly describe your situation to help the attorney prepare…" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          </div>
        </div>

        {/* Summary */}
        <div style={{ position: 'sticky', top: 24 }}>
          <div style={{ background: 'white', borderRadius: 16, border: '1px solid #e2d9c5', padding: 24, marginBottom: 16 }}>
            <h3 style={{ fontSize: '1rem', marginBottom: 16 }}>Booking Summary</h3>
            {[['Attorney', `${lawyer.firstName} ${lawyer.lastName}`], ['Type', form.type.replace(/-/g,' ')], ['Mode', form.mode], ['Date', form.date || 'Not selected'], ['Time', form.time || 'Not selected']].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', padding: '8px 0', borderBottom: '1px solid #f0ece0' }}>
                <span style={{ color: '#718096' }}>{k}</span>
                <span style={{ fontWeight: 600, color: '#0f1729', textTransform: 'capitalize' }}>{v}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16, paddingTop: 16, borderTop: '2px solid #0f1729' }}>
              <span style={{ fontWeight: 700 }}>Consultation Fee</span>
              <span style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.25rem', fontWeight: 800, color: '#c8a96e' }}>${lawyer.consultationFee}</span>
            </div>
          </div>
          <button onClick={handleBook} className={`btn btn-primary btn-full btn-lg ${loading ? 'btn-loading' : ''}`} disabled={loading}>
            {!loading && '📅 Confirm Booking'}
          </button>
          <p style={{ fontSize: '0.75rem', color: '#718096', textAlign: 'center', marginTop: 12 }}>Free cancellation up to 24 hours before your appointment</p>
        </div>
      </div>
    </DashboardLayout>
  );
}
