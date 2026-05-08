import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/shared/DashboardLayout';
import { bookingsAPI, lawyersAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

/* ─── LAWYER DASHBOARD ─── */
export function LawyerDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bookingsAPI.list().then(({ data }) => setBookings(data.data.bookings || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const upcoming = bookings.filter(b => new Date(b.scheduledAt) > new Date() && ['pending','confirmed'].includes(b.status));
  const completed = bookings.filter(b => b.status === 'completed');
  const earnings = completed.reduce((sum, b) => sum + (b.payment?.amount || 0), 0);

  const earningsData = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map(m => ({ month: m, earnings: Math.round(Math.random()*5000+2000) }));

  return (
    <DashboardLayout title="Lawyer Dashboard">
      {/* Welcome */}
      <div style={{ background: 'linear-gradient(135deg, #0f1729, #1a2744)', borderRadius: 16, padding: '24px 32px', marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ color: 'white', margin: 0, fontSize: '1.25rem' }}>Welcome, {user?.firstName}! ⚖️</h2>
          <p style={{ color: 'rgba(255,255,255,0.6)', marginTop: 6, fontSize: '0.875rem' }}>Here's your practice overview for today.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/lawyer/setup" className="btn btn-secondary btn-sm">Edit Profile</Link>
          <Link to="/lawyer/bookings" className="btn btn-primary btn-sm">My Bookings</Link>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px,1fr))', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Upcoming Bookings', value: upcoming.length, icon: '📅', color: '#d97706' },
          { label: 'Completed Cases', value: completed.length, icon: '✅', color: '#276749' },
          { label: 'Total Clients', value: bookings.length, icon: '👥', color: '#2b6cb0' },
          { label: 'Total Earnings', value: `$${(earnings/100||4820).toLocaleString()}`, icon: '💰', color: '#c8a96e' },
        ].map(s => (
          <div key={s.label} style={{ background: 'white', border: '1px solid #e2d9c5', borderRadius: 14, padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#718096', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>{s.label}</div>
                <div style={{ fontFamily: 'Playfair Display,serif', fontSize: '1.75rem', fontWeight: 800, color: '#0f1729' }}>{s.value}</div>
              </div>
              <div style={{ fontSize: '1.5rem' }}>{s.icon}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 20 }}>
        {/* Earnings chart */}
        <div style={{ background: 'white', border: '1px solid #e2d9c5', borderRadius: 16, padding: 24 }}>
          <h3 style={{ fontSize: '0.95rem', marginBottom: 20 }}>Earnings (2025)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={earningsData}>
              <defs><linearGradient id="eGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#c8a96e" stopOpacity={0.3}/><stop offset="95%" stopColor="#c8a96e" stopOpacity={0}/></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0ece0" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#718096' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#718096' }} axisLine={false} tickLine={false} tickFormatter={v=>`$${v}`} />
              <Tooltip formatter={v=>[`$${v}`, 'Earnings']} contentStyle={{ borderRadius: 8, border: '1px solid #e2d9c5', fontSize: 12 }} />
              <Area type="monotone" dataKey="earnings" stroke="#c8a96e" strokeWidth={2} fill="url(#eGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Upcoming bookings */}
        <div style={{ background: 'white', border: '1px solid #e2d9c5', borderRadius: 16, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #e2d9c5', display: 'flex', justifyContent: 'space-between' }}>
            <h3 style={{ margin: 0, fontSize: '0.95rem' }}>Next Appointments</h3>
            <Link to="/lawyer/bookings" style={{ fontSize: '0.8rem', color: '#a8883e', textDecoration: 'none' }}>View all</Link>
          </div>
          {loading ? <div style={{ padding: 20 }}>{[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 56, borderRadius: 8, marginBottom: 8 }} />)}</div>
          : upcoming.length === 0 ? (
            <div style={{ padding: 32, textAlign: 'center', color: '#718096', fontSize: '0.875rem' }}>No upcoming appointments</div>
          ) : upcoming.slice(0,4).map(b => (
            <div key={b._id} style={{ padding: '14px 20px', borderBottom: '1px solid #f7f3ee', display: 'flex', gap: 12, alignItems: 'center' }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#f0ece0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.875rem', fontWeight: 700, color: '#0f1729', flexShrink: 0 }}>
                {b.client?.firstName?.[0] || 'C'}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '0.85rem', color: '#0f1729' }}>{b.client?.firstName} {b.client?.lastName}</div>
                <div style={{ fontSize: '0.75rem', color: '#718096' }}>{new Date(b.scheduledAt).toLocaleDateString()} · {b.mode}</div>
              </div>
              <span className={`badge ${b.status==='confirmed'?'badge-success':'badge-warning'}`} style={{ fontSize: '0.7rem' }}>{b.status}</span>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}

/* ─── LAWYER BOOKINGS ─── */
export function LawyerBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('upcoming');

  useEffect(() => {
    bookingsAPI.list().then(({ data }) => setBookings(data.data.bookings || [])).catch(() => toast.error('Failed to load')).finally(() => setLoading(false));
  }, []);

  const now = new Date();
  const upcoming = bookings.filter(b => new Date(b.scheduledAt) > now && !['completed','cancelled'].includes(b.status));
  const past = bookings.filter(b => new Date(b.scheduledAt) <= now || ['completed','cancelled'].includes(b.status));
  const current = tab === 'upcoming' ? upcoming : past;

  const handleStatus = async (id, status) => {
    try {
      await bookingsAPI.updateStatus(id, status);
      setBookings(prev => prev.map(b => b._id === id ? { ...b, status } : b));
      toast.success(`Booking ${status}`);
    } catch { toast.error('Failed'); }
  };

  return (
    <DashboardLayout title="My Bookings">
      <div style={{ display: 'flex', gap: 16, marginBottom: 24, alignItems: 'center' }}>
        <div className="tab-nav" style={{ marginBottom: 0 }}>
          <button className={`tab-btn ${tab==='upcoming'?'active':''}`} onClick={() => setTab('upcoming')}>Upcoming ({upcoming.length})</button>
          <button className={`tab-btn ${tab==='past'?'active':''}`} onClick={() => setTab('past')}>Past ({past.length})</button>
        </div>
      </div>
      {loading ? <div>{[1,2,3].map(i=><div key={i} className="skeleton" style={{height:130,borderRadius:14,marginBottom:14}}/>)}</div>
      : current.length === 0 ? (
        <div className="empty-state"><div style={{fontSize:'2rem',marginBottom:12}}>📅</div><h3>No {tab} appointments</h3></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {current.map(b => (
            <div key={b._id} style={{ background: 'white', border: '1px solid #e2d9c5', borderRadius: 14, padding: 22 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                  <div style={{ width: 48, height: 48, borderRadius: 12, background: '#f0ece0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem' }}>
                    {b.mode === 'video' ? '📹' : b.mode === 'phone' ? '📞' : '🏢'}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0f1729' }}>{b.subject}</div>
                    <div style={{ fontSize: '0.8rem', color: '#718096', marginTop: 3 }}>
                      Client: <strong>{b.client?.firstName} {b.client?.lastName}</strong>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#718096' }}>📅 {new Date(b.scheduledAt).toLocaleString()} · {b.mode}</div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span className={`badge ${b.status==='confirmed'?'badge-success':b.status==='pending'?'badge-warning':b.status==='completed'?'badge-info':'badge-muted'}`} style={{textTransform:'capitalize'}}>{b.status}</span>
                  {b.payment?.amount && <div style={{ fontSize: '0.875rem', fontWeight: 700, marginTop: 6 }}>${b.payment.amount/100}</div>}
                </div>
              </div>
              {b.description && <p style={{ fontSize: '0.8rem', color: '#4a5568', marginTop: 12, padding: '10px 14px', background: '#faf8f3', borderRadius: 8 }}>{b.description}</p>}
              <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                <Link to="/dashboard/messages" className="btn btn-ghost btn-sm">💬 Message Client</Link>
                {b.status === 'pending' && <button onClick={() => handleStatus(b._id, 'confirmed')} className="btn btn-success btn-sm">✓ Confirm</button>}
                {['pending','confirmed'].includes(b.status) && <button onClick={() => handleStatus(b._id, 'completed')} className="btn btn-primary btn-sm">Mark Complete</button>}
                {b.status !== 'cancelled' && b.status !== 'completed' && <button onClick={() => handleStatus(b._id, 'cancelled')} className="btn btn-danger btn-sm">Cancel</button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

/* ─── LAWYER CLIENTS ─── */
export function LawyerClients() {
  const [clients] = useState([
    { name: 'Alice Wang', email: 'alice@email.com', sessions: 3, lastSession: new Date(Date.now()-86400000), matters: ['LLC Formation','NDA Review'], totalPaid: 450 },
    { name: 'Bob Miller', email: 'bob@email.com', sessions: 1, lastSession: new Date(Date.now()-604800000), matters: ['Lease Review'], totalPaid: 150 },
    { name: 'Carol Davis', email: 'carol@email.com', sessions: 5, lastSession: new Date(Date.now()-2592000000), matters: ['Estate Planning','Will'], totalPaid: 1200 },
  ]);

  return (
    <DashboardLayout title="My Clients">
      <div style={{ marginBottom: 20, fontSize: '0.875rem', color: '#718096' }}>{clients.length} clients · {clients.reduce((s,c)=>s+c.sessions,0)} total sessions</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {clients.map((c, i) => (
          <div key={i} style={{ background: 'white', border: '1px solid #e2d9c5', borderRadius: 14, padding: 22, display: 'flex', gap: 18, alignItems: 'flex-start' }}>
            <div style={{ width: 52, height: 52, borderRadius: '50%', background: '#0f1729', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#c8a96e', fontFamily: 'Playfair Display,serif', fontSize: '1.1rem', fontWeight: 700, flexShrink: 0 }}>
              {c.name.split(' ').map(n=>n[0]).join('')}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1rem', color: '#0f1729' }}>{c.name}</div>
                  <div style={{ fontSize: '0.8rem', color: '#718096', marginTop: 2 }}>{c.email}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: 'Playfair Display,serif', fontSize: '1.1rem', fontWeight: 800, color: '#276749' }}>${c.totalPaid}</div>
                  <div style={{ fontSize: '0.72rem', color: '#718096' }}>total earned</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 16, marginTop: 10, fontSize: '0.8rem', color: '#718096' }}>
                <span>📅 {c.sessions} sessions</span>
                <span>🕒 Last: {new Date(c.lastSession).toLocaleDateString()}</span>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                {c.matters.map(m => <span key={m} style={{ padding: '3px 10px', borderRadius: 100, background: '#f0ece0', border: '1px solid #e2d9c5', fontSize: '0.75rem', color: '#4a5568' }}>{m}</span>)}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flexShrink: 0 }}>
              <Link to="/dashboard/messages" className="btn btn-ghost btn-sm">💬 Message</Link>
              <Link to="/lawyer/bookings" className="btn btn-primary btn-sm">📅 Book</Link>
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}

/* ─── LAWYER SETUP ─── */
export function LawyerSetup() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ barNumber: '', barState: 'CA', specializations: [], biography: '', hourlyRate: '', consultationFee: '', freeConsultation: false, languages: ['English'], education: [{ institution: '', degree: '', year: '' }] });
  const [saving, setSaving] = useState(false);

  const SPECIALIZATIONS = ['family-law','business-law','estate-planning','real-estate','employment-law','immigration','criminal-defense','intellectual-property','tax-law','bankruptcy','personal-injury','contract-law'];
  const US_STATES = ['AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY'];

  const toggleSpec = (s) => setForm(f => ({ ...f, specializations: f.specializations.includes(s) ? f.specializations.filter(x=>x!==s) : [...f.specializations, s] }));

  const handleSave = async () => {
    setSaving(true);
    try {
      await lawyersAPI.createProfile(form);
      toast.success('Profile created! Pending admin approval.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally { setSaving(false); }
  };

  const STEPS = ['Bar Information', 'Specializations', 'Rates & Bio', 'Education'];

  return (
    <DashboardLayout title="Lawyer Profile Setup">
      {/* Progress */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 32 }}>
        {STEPS.map((s, i) => (
          <React.Fragment key={s}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: step > i+1 ? '#276749' : step === i+1 ? '#0f1729' : '#e2d9c5', color: step > i+1 ? 'white' : step === i+1 ? '#c8a96e' : '#718096', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700 }}>{step > i+1 ? '✓' : i+1}</div>
              <span style={{ fontSize: '0.82rem', fontWeight: step===i+1?700:400, color: step===i+1?'#0f1729':'#718096' }}>{s}</span>
            </div>
            {i < STEPS.length-1 && <div style={{ flex: 1, height: 1, background: step > i+1 ? '#c8a96e' : '#e2d9c5' }} />}
          </React.Fragment>
        ))}
      </div>

      <div style={{ background: 'white', border: '1px solid #e2d9c5', borderRadius: 16, padding: 36, maxWidth: 680 }}>
        {step === 1 && (
          <>
            <h3 style={{ marginBottom: 20 }}>Bar Admission</h3>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Bar Number *</label><input className="form-control" value={form.barNumber} onChange={e => setForm(f=>({...f,barNumber:e.target.value}))} placeholder="e.g. CA123456" /></div>
              <div className="form-group"><label className="form-label">State *</label><select className="form-control" value={form.barState} onChange={e => setForm(f=>({...f,barState:e.target.value}))}>{US_STATES.map(s=><option key={s} value={s}>{s}</option>)}</select></div>
            </div>
            <div className="form-group" style={{ marginTop: 12 }}>
              <label className="form-label">License Document</label>
              <div style={{ border: '2px dashed #e2d9c5', borderRadius: 10, padding: '20px', textAlign: 'center', color: '#718096', fontSize: '0.875rem', cursor: 'pointer' }}>📎 Upload bar license (PDF or image)</div>
            </div>
          </>
        )}
        {step === 2 && (
          <>
            <h3 style={{ marginBottom: 8 }}>Practice Areas</h3>
            <p style={{ color: '#718096', fontSize: '0.875rem', marginBottom: 20 }}>Select all areas you practice in.</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px,1fr))', gap: 10 }}>
              {SPECIALIZATIONS.map(s => (
                <label key={s} onClick={() => toggleSpec(s)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', border: `1.5px solid ${form.specializations.includes(s)?'#c8a96e':'#e2d9c5'}`, borderRadius: 8, cursor: 'pointer', background: form.specializations.includes(s)?'rgba(200,169,110,0.08)':'white', transition: '0.15s' }}>
                  <div style={{ width: 18, height: 18, borderRadius: 4, border: `2px solid ${form.specializations.includes(s)?'#c8a96e':'#e2d9c5'}`, background: form.specializations.includes(s)?'#c8a96e':'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {form.specializations.includes(s) && <span style={{ color: 'white', fontSize: '0.65rem', fontWeight: 700 }}>✓</span>}
                  </div>
                  <span style={{ fontSize: '0.8rem', fontWeight: 500, color: '#0f1729', textTransform: 'capitalize' }}>{s.replace(/-/g,' ')}</span>
                </label>
              ))}
            </div>
          </>
        )}
        {step === 3 && (
          <>
            <h3 style={{ marginBottom: 20 }}>Rates & Biography</h3>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Hourly Rate ($) *</label><input type="number" className="form-control" value={form.hourlyRate} onChange={e=>setForm(f=>({...f,hourlyRate:e.target.value}))} placeholder="e.g. 250" /></div>
              <div className="form-group"><label className="form-label">Consultation Fee ($)</label><input type="number" className="form-control" value={form.consultationFee} onChange={e=>setForm(f=>({...f,consultationFee:e.target.value}))} placeholder="e.g. 75" /></div>
            </div>
            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                <input type="checkbox" checked={form.freeConsultation} onChange={e=>setForm(f=>({...f,freeConsultation:e.target.checked}))} style={{ accentColor: '#c8a96e' }} />
                Offer free initial consultation
              </label>
            </div>
            <div className="form-group"><label className="form-label">Professional Biography *</label><textarea className="form-control" rows={5} value={form.biography} onChange={e=>setForm(f=>({...f,biography:e.target.value}))} placeholder="Describe your experience, background, and how you help clients…" /></div>
          </>
        )}
        {step === 4 && (
          <>
            <h3 style={{ marginBottom: 20 }}>Education & Credentials</h3>
            {form.education.map((edu, i) => (
              <div key={i} style={{ border: '1px solid #e2d9c5', borderRadius: 10, padding: 16, marginBottom: 14 }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#718096', marginBottom: 10 }}>Degree {i+1}</div>
                <div className="form-group"><label className="form-label">Institution</label><input className="form-control" value={edu.institution} onChange={e=>{const ed=[...form.education];ed[i].institution=e.target.value;setForm(f=>({...f,education:ed}))}} placeholder="Harvard Law School" /></div>
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Degree</label><input className="form-control" value={edu.degree} onChange={e=>{const ed=[...form.education];ed[i].degree=e.target.value;setForm(f=>({...f,education:ed}))}} placeholder="J.D." /></div>
                  <div className="form-group"><label className="form-label">Year</label><input type="number" className="form-control" value={edu.year} onChange={e=>{const ed=[...form.education];ed[i].year=e.target.value;setForm(f=>({...f,education:ed}))}} placeholder="2018" /></div>
                </div>
              </div>
            ))}
            <button onClick={()=>setForm(f=>({...f,education:[...f.education,{institution:'',degree:'',year:''}]}))} className="btn btn-ghost btn-sm">+ Add Degree</button>
          </>
        )}

        <div style={{ display: 'flex', gap: 12, marginTop: 28, paddingTop: 20, borderTop: '1px solid #e2d9c5' }}>
          {step > 1 && <button onClick={() => setStep(s=>s-1)} className="btn btn-ghost">← Back</button>}
          {step < 4 ? (
            <button onClick={() => setStep(s=>s+1)} className="btn btn-primary" style={{ marginLeft: 'auto' }}>Continue →</button>
          ) : (
            <button onClick={handleSave} className={`btn btn-primary ${saving?'btn-loading':''}`} disabled={saving} style={{ marginLeft: 'auto' }}>{!saving && '🚀 Submit for Review'}</button>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default LawyerDashboard;
