import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/shared/DashboardLayout';
import { businessAPI, paymentsAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

/* ═══════════════════════════════════════════════════════════════════
   BUSINESS REGISTRATION
═══════════════════════════════════════════════════════════════════ */
export function BusinessReg() {
  const [businesses, setBusinesses] = useState([]);
  const [showForm, setShowForm]     = useState(false);
  const [loading, setLoading]       = useState(true);
  const [saving, setSaving]         = useState(false);
  const [step, setStep]             = useState(1);
  const [form, setForm] = useState({
    legalName: '', dba: '', entityType: 'llc', state: 'CA', purpose: '',
    principalAddress: { street: '', city: '', state: 'CA', zipCode: '' },
    officers: [{ name: '', title: 'manager', email: '', ownershipPercentage: 100 }]
  });

  const ENTITY_TYPES = [
    { value: 'llc',              label: 'Limited Liability Company (LLC)' },
    { value: 'corporation',      label: 'Corporation (C-Corp)' },
    { value: 's-corporation',    label: 'S-Corporation' },
    { value: 'partnership',      label: 'General Partnership' },
    { value: 'sole-proprietorship', label: 'Sole Proprietorship' },
    { value: 'nonprofit',        label: 'Non-Profit Organization' },
  ];
  const US_STATES = ['AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA',
    'KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY',
    'NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY'];

  useEffect(() => {
    businessAPI.list()
      .then(({ data }) => setBusinesses(data.data.businesses || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async () => {
    if (!form.legalName) { toast.error('Business name is required'); return; }
    setSaving(true);
    try {
      const { data } = await businessAPI.create(form);
      setBusinesses(prev => [...prev, data.data.business]);
      setShowForm(false);
      setStep(1);
      toast.success('Business registration submitted! Under review.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally { setSaving(false); }
  };

  const STATUS_CLS = { pending: 'badge-warning', 'in-review': 'badge-info', approved: 'badge-success', active: 'badge-success', rejected: 'badge-danger' };

  return (
    <DashboardLayout title="Business Registration">
      {/* Banner */}
      <div style={{ background:'linear-gradient(135deg,#0f1729,#1a2744)', borderRadius:16, padding:'28px 32px', marginBottom:28, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <div>
          <h2 style={{ color:'white', margin:0, fontSize:'1.25rem' }}>Business Formation & Compliance</h2>
          <p style={{ color:'rgba(255,255,255,0.6)', marginTop:6, fontSize:'0.875rem' }}>Register your LLC, Corporation, or other entity and track compliance.</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn btn-primary">+ Register Business</button>
      </div>

      {/* Info cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(230px,1fr))', gap:16, marginBottom:28 }}>
        {[
          { icon:'🏢', title:'LLC Formation',   desc:'From $49 + state fees', color:'#f0fff4' },
          { icon:'📊', title:'Corporation',      desc:'C-Corp or S-Corp setup', color:'#ebf8ff' },
          { icon:'📋', title:'Annual Reports',   desc:'Stay compliant yearly',  color:'#fffbeb' },
          { icon:'🔢', title:'EIN Registration', desc:'Federal tax ID (free)',  color:'#faf5ff' },
        ].map(c => (
          <div key={c.title} style={{ background:c.color, border:'1px solid #e2d9c5', borderRadius:12, padding:20, display:'flex', gap:14, alignItems:'center' }}>
            <div style={{ fontSize:'2rem' }}>{c.icon}</div>
            <div>
              <div style={{ fontWeight:700, fontSize:'0.875rem', color:'#0f1729' }}>{c.title}</div>
              <div style={{ fontSize:'0.8rem', color:'#718096' }}>{c.desc}</div>
            </div>
          </div>
        ))}
      </div>

      {/* List */}
      <h3 style={{ fontSize:'1rem', marginBottom:16 }}>Your Businesses</h3>
      {loading ? <div className="skeleton" style={{ height:80, borderRadius:12 }} /> :
        businesses.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize:'2.5rem', marginBottom:12 }}>🏢</div>
            <h3>No businesses registered yet</h3>
            <p>Start the registration process to form your entity.</p>
            <button onClick={() => setShowForm(true)} className="btn btn-primary" style={{ marginTop:16 }}>Register a Business</button>
          </div>
        ) : businesses.map(b => (
          <div key={b._id} style={{ background:'white', border:'1px solid #e2d9c5', borderRadius:12, padding:20, display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
            <div style={{ display:'flex', gap:14, alignItems:'center' }}>
              <div style={{ width:44, height:44, background:'#f0ece0', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.25rem' }}>🏢</div>
              <div>
                <div style={{ fontWeight:700, color:'#0f1729' }}>{b.legalName}</div>
                <div style={{ fontSize:'0.8rem', color:'#718096' }}>{b.entityType?.toUpperCase()} · {b.state}</div>
              </div>
            </div>
            <span className={`badge ${STATUS_CLS[b.status] || 'badge-muted'}`} style={{ textTransform:'capitalize' }}>{b.status}</span>
          </div>
        ))
      }

      {/* Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" style={{ maxWidth:640 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Register a Business — Step {step}/3</h3>
              <button className="modal-close" onClick={() => setShowForm(false)}>✕</button>
            </div>
            <div style={{ padding:'8px 28px 0' }}>
              <div className="progress-bar"><div className="progress-fill" style={{ width:`${(step/3)*100}%` }} /></div>
            </div>
            <div className="modal-body">
              {step === 1 && (
                <>
                  <div className="form-group">
                    <label className="form-label">Legal Business Name *</label>
                    <input className="form-control" value={form.legalName} onChange={e => setForm(f=>({...f,legalName:e.target.value}))} placeholder="Acme LLC" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">DBA (Doing Business As)</label>
                    <input className="form-control" value={form.dba} onChange={e => setForm(f=>({...f,dba:e.target.value}))} placeholder="Optional trade name" />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Entity Type *</label>
                      <select className="form-control" value={form.entityType} onChange={e => setForm(f=>({...f,entityType:e.target.value}))}>
                        {ENTITY_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">State of Formation *</label>
                      <select className="form-control" value={form.state} onChange={e => setForm(f=>({...f,state:e.target.value}))}>
                        {US_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Business Purpose</label>
                    <textarea className="form-control" rows={3} value={form.purpose} onChange={e => setForm(f=>({...f,purpose:e.target.value}))} placeholder="Describe your business activities…" />
                  </div>
                </>
              )}
              {step === 2 && (
                <>
                  <div className="form-group"><label className="form-label">Street Address</label><input className="form-control" value={form.principalAddress.street} onChange={e => setForm(f=>({...f,principalAddress:{...f.principalAddress,street:e.target.value}}))} /></div>
                  <div className="form-row">
                    <div className="form-group"><label className="form-label">City</label><input className="form-control" value={form.principalAddress.city} onChange={e => setForm(f=>({...f,principalAddress:{...f.principalAddress,city:e.target.value}}))} /></div>
                    <div className="form-group"><label className="form-label">ZIP Code</label><input className="form-control" value={form.principalAddress.zipCode} onChange={e => setForm(f=>({...f,principalAddress:{...f.principalAddress,zipCode:e.target.value}}))} /></div>
                  </div>
                </>
              )}
              {step === 3 && (
                <>
                  <h4 style={{ marginBottom:14, fontSize:'0.95rem' }}>Officers / Members</h4>
                  {form.officers.map((o, i) => (
                    <div key={i} style={{ border:'1px solid #e2d9c5', borderRadius:10, padding:16, marginBottom:12 }}>
                      <div className="form-row">
                        <div className="form-group" style={{ marginBottom:0 }}>
                          <label className="form-label">Full Name</label>
                          <input className="form-control" value={o.name} onChange={e=>{const of=[...form.officers];of[i].name=e.target.value;setForm(f=>({...f,officers:of}))}} />
                        </div>
                        <div className="form-group" style={{ marginBottom:0 }}>
                          <label className="form-label">Title</label>
                          <select className="form-control" value={o.title} onChange={e=>{const of=[...form.officers];of[i].title=e.target.value;setForm(f=>({...f,officers:of}))}}>
                            {['manager','member','president','ceo','cfo','secretary'].map(t=><option key={t} value={t} style={{textTransform:'capitalize'}}>{t}</option>)}
                          </select>
                        </div>
                      </div>
                    </div>
                  ))}
                  <button onClick={()=>setForm(f=>({...f,officers:[...f.officers,{name:'',title:'member',email:'',ownershipPercentage:0}]}))} className="btn btn-ghost btn-sm">+ Add Officer</button>
                </>
              )}
            </div>
            <div className="modal-footer">
              {step > 1 && <button className="btn btn-ghost" onClick={()=>setStep(s=>s-1)}>Back</button>}
              <button className="btn btn-ghost" onClick={()=>{setShowForm(false);setStep(1);}}>Cancel</button>
              {step < 3
                ? <button className="btn btn-primary" onClick={()=>setStep(s=>s+1)} disabled={step===1&&!form.legalName}>Next →</button>
                : <button className={`btn btn-primary ${saving?'btn-loading':''}`} onClick={handleSubmit} disabled={saving}>{!saving&&'🏢 Submit Registration'}</button>
              }
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   SUBSCRIPTION — No credit card / no Stripe. One-click local upgrade.
═══════════════════════════════════════════════════════════════════ */
export function Subscription() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [plans, setPlans]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [upgrading, setUpgrading] = useState('');
  const [annual, setAnnual]     = useState(false);
  const [history, setHistory]   = useState([]);

  useEffect(() => {
    Promise.all([paymentsAPI.getPlans(), paymentsAPI.getHistory()])
      .then(([plansRes, histRes]) => {
        setPlans(plansRes.data.data.plans || []);
        setHistory(histRes.data.data.payments || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const currentPlan = user?.subscription?.plan || 'free';
  const planOrder   = { free:0, basic:1, pro:2, enterprise:3 };

  const handleSubscribe = async (slug) => {
    if (slug === currentPlan) return;
    setUpgrading(slug);
    try {
      const { data } = await paymentsAPI.subscribe({ plan: slug, billingPeriod: annual ? 'annual' : 'monthly' });
      // Update local user state so UI reflects new plan immediately
      updateUser({ subscription: { ...user.subscription, plan: slug, status: 'active', cancelAtPeriodEnd: false } });
      toast.success(`🎉 Upgraded to ${slug.charAt(0).toUpperCase()+slug.slice(1)} plan!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upgrade failed');
    } finally { setUpgrading(''); }
  };

  const handleCancel = async () => {
    if (!window.confirm('Cancel your subscription? You keep access until the end of the billing period.')) return;
    try {
      await paymentsAPI.cancel();
      updateUser({ subscription: { ...user.subscription, cancelAtPeriodEnd: true } });
      toast.success('Subscription will cancel at period end.');
    } catch { toast.error('Cancel failed'); }
  };

  const COLORS = { free:'#718096', basic:'#2b6cb0', pro:'#c8a96e', enterprise:'#276749' };

  if (loading) return <DashboardLayout title="Subscription"><div style={{padding:60,textAlign:'center'}}>Loading…</div></DashboardLayout>;

  return (
    <DashboardLayout title="Subscription">
      {/* Current plan banner */}
      <div style={{ background:'linear-gradient(135deg,#0f1729,#1a2744)', borderRadius:16, padding:'24px 32px', marginBottom:28, display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:16 }}>
        <div>
          <div style={{ color:'rgba(255,255,255,0.5)', fontSize:'0.78rem', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:6 }}>Current Plan</div>
          <div style={{ display:'flex', alignItems:'center', gap:14 }}>
            <span style={{ fontFamily:'Playfair Display,serif', fontSize:'1.75rem', fontWeight:800, color:COLORS[currentPlan] || '#c8a96e', textTransform:'capitalize' }}>{currentPlan}</span>
            {user?.subscription?.status === 'active' && <span style={{ background:'#f0fff4', color:'#276749', fontSize:'0.7rem', fontWeight:700, padding:'3px 10px', borderRadius:100 }}>● Active</span>}
            {user?.subscription?.cancelAtPeriodEnd && <span style={{ background:'#fff5f5', color:'#c53030', fontSize:'0.7rem', fontWeight:700, padding:'3px 10px', borderRadius:100 }}>Cancels at period end</span>}
          </div>
          {user?.subscription?.currentPeriodEnd && (
            <div style={{ color:'rgba(255,255,255,0.5)', fontSize:'0.8rem', marginTop:6 }}>
              Renews: {new Date(user.subscription.currentPeriodEnd).toLocaleDateString()}
            </div>
          )}
        </div>
        {currentPlan !== 'free' && !user?.subscription?.cancelAtPeriodEnd && (
          <button onClick={handleCancel} className="btn btn-ghost btn-sm" style={{ color:'#fc8181', border:'1px solid rgba(252,129,129,0.3)' }}>Cancel Subscription</button>
        )}
      </div>

      {/* Billing toggle */}
      <div style={{ display:'flex', justifyContent:'center', alignItems:'center', gap:12, marginBottom:32 }}>
        <span style={{ fontWeight:600, fontSize:'0.875rem', color:annual?'#718096':'#0f1729' }}>Monthly</span>
        <div onClick={()=>setAnnual(!annual)} style={{ width:48, height:26, background:annual?'#c8a96e':'#e2d9c5', borderRadius:100, position:'relative', cursor:'pointer', transition:'0.3s' }}>
          <div style={{ width:20, height:20, background:'white', borderRadius:'50%', position:'absolute', top:3, left:annual?25:3, transition:'0.3s', boxShadow:'0 1px 4px rgba(0,0,0,0.2)' }} />
        </div>
        <span style={{ fontWeight:600, fontSize:'0.875rem', color:annual?'#0f1729':'#718096' }}>Annual</span>
        <span style={{ background:'#276749', color:'white', fontSize:'0.7rem', fontWeight:700, padding:'3px 10px', borderRadius:100 }}>Save ~17%</span>
      </div>

      {/* Plan cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))', gap:20, marginBottom:36 }}>
        {plans.map(plan => {
          const isCurrent  = plan.slug === currentPlan;
          const isUpgrade  = planOrder[plan.slug] > planOrder[currentPlan];
          const isDowngrade = planOrder[plan.slug] < planOrder[currentPlan];
          const price      = annual ? plan.price?.annual : plan.price?.monthly;
          const color      = COLORS[plan.slug] || '#718096';

          return (
            <div key={plan.slug} style={{ background:'white', border:`2px solid ${isCurrent?color:'#e2d9c5'}`, borderRadius:18, padding:28, position:'relative', overflow:'hidden', transition:'0.2s' }}
              onMouseEnter={e=>{if(!isCurrent){e.currentTarget.style.borderColor=color;e.currentTarget.style.transform='translateY(-3px)';e.currentTarget.style.boxShadow='0 12px 32px rgba(15,23,41,0.1)';}}}
              onMouseLeave={e=>{if(!isCurrent){e.currentTarget.style.borderColor='#e2d9c5';e.currentTarget.style.transform='none';e.currentTarget.style.boxShadow='none';}}}>

              {plan.popular && !isCurrent && (
                <div style={{ position:'absolute', top:14, right:14, background:'#c8a96e', color:'#0f1729', fontSize:'0.65rem', fontWeight:800, padding:'3px 10px', borderRadius:100, textTransform:'uppercase' }}>Popular</div>
              )}
              {isCurrent && (
                <div style={{ position:'absolute', top:14, right:14, background:color, color:'white', fontSize:'0.65rem', fontWeight:800, padding:'3px 10px', borderRadius:100, textTransform:'uppercase' }}>✓ Current</div>
              )}

              <div style={{ fontSize:'0.75rem', fontWeight:800, color, textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:6 }}>{plan.name}</div>
              <div style={{ fontFamily:'Playfair Display,serif', fontSize:'2.25rem', fontWeight:800, color:'#0f1729', marginBottom:4 }}>
                ${price}<span style={{ fontFamily:'DM Sans,sans-serif', fontSize:'1rem', fontWeight:400, color:'#718096' }}>/mo</span>
              </div>
              {annual && plan.price?.annual > 0 && (
                <div style={{ fontSize:'0.75rem', color:'#718096', marginBottom:4 }}>Billed ${plan.price.annual}/year</div>
              )}
              {price === 0 && <div style={{ fontSize:'0.8rem', color:'#276749', fontWeight:600, marginBottom:4 }}>Free forever</div>}

              <ul style={{ listStyle:'none', margin:'20px 0', padding:0, display:'flex', flexDirection:'column', gap:8 }}>
                {(plan.features || []).slice(0,6).map((f,i) => (
                  <li key={i} style={{ display:'flex', alignItems:'flex-start', gap:8, fontSize:'0.82rem', color:'#4a5568' }}>
                    <span style={{ color:'#276749', fontWeight:700, flexShrink:0 }}>✓</span>{f}
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleSubscribe(plan.slug)}
                disabled={isCurrent || upgrading === plan.slug}
                className={`btn btn-full ${upgrading===plan.slug?'btn-loading':''}`}
                style={{
                  background: isCurrent ? '#f0ece0' : isUpgrade ? color : '#f0ece0',
                  color:       isCurrent ? '#718096' : isUpgrade ? (plan.slug==='pro'?'#0f1729':'white') : '#0f1729',
                  fontWeight:  700,
                  cursor:      isCurrent ? 'default' : 'pointer',
                  border:      'none',
                  padding:     '12px 0',
                  marginTop:   4,
                }}>
                {!upgrading && (isCurrent ? 'Current Plan' : isUpgrade ? `Upgrade to ${plan.name}` : `Switch to ${plan.name}`)}
              </button>
            </div>
          );
        })}
      </div>

      {/* No credit card notice */}
      <div style={{ background:'#f0fff4', border:'1px solid #c6f6d5', borderRadius:12, padding:'16px 20px', marginBottom:28, display:'flex', gap:12, alignItems:'flex-start' }}>
        <span style={{ fontSize:'1.25rem', flexShrink:0 }}>ℹ️</span>
        <div>
          <div style={{ fontWeight:700, fontSize:'0.875rem', color:'#276749', marginBottom:4 }}>No credit card required</div>
          <div style={{ fontSize:'0.825rem', color:'#2f855a', lineHeight:1.6 }}>
            Plans are activated instantly with no payment needed in this demo. In a production deployment you can integrate any payment gateway (Razorpay, PayPal, bank transfer, etc.).
          </div>
        </div>
      </div>

      {/* Payment history */}
      {history.length > 0 && (
        <div style={{ background:'white', border:'1px solid #e2d9c5', borderRadius:16, overflow:'hidden' }}>
          <div style={{ padding:'18px 24px', borderBottom:'1px solid #e2d9c5' }}>
            <h3 style={{ margin:0, fontSize:'0.95rem' }}>Payment History</h3>
          </div>
          <div className="table-container" style={{ border:'none' }}>
            <table>
              <thead><tr><th>Date</th><th>Description</th><th>Amount</th><th>Status</th><th>Reference</th></tr></thead>
              <tbody>
                {history.map((p,i) => (
                  <tr key={i}>
                    <td style={{ fontSize:'0.8rem' }}>{new Date(p.createdAt).toLocaleDateString()}</td>
                    <td style={{ fontSize:'0.875rem' }}>{p.description || p.type}</td>
                    <td style={{ fontWeight:700, fontFamily:'Playfair Display,serif' }}>${(p.amount/100).toFixed(2)}</td>
                    <td><span className={`badge ${p.status==='succeeded'?'badge-success':'badge-danger'}`}>{p.status}</span></td>
                    <td style={{ fontSize:'0.75rem', fontFamily:'monospace', color:'#718096' }}>{p.paymentRef || p.metadata?.subscriptionRef || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   SETTINGS
═══════════════════════════════════════════════════════════════════ */
export function Settings() {
  const { user, updateUser } = useAuth();
  const [form, setForm]     = useState({ firstName: user?.firstName||'', lastName: user?.lastName||'', email: user?.email||'', phone: user?.phone||'' });
  const [pwForm, setPwForm] = useState({ currentPassword:'', newPassword:'', confirmPassword:'' });
  const [saving, setSaving] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const { authAPI } = await import('../../utils/api');
      const { data } = await authAPI.updateProfile(form);
      updateUser(data.data.user);
      toast.success('Profile updated!');
    } catch { toast.error('Update failed'); }
    finally { setSaving(false); }
  };

  const handleChangePassword = async () => {
    if (pwForm.newPassword !== pwForm.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (pwForm.newPassword.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    setSavingPw(true);
    try {
      const { authAPI } = await import('../../utils/api');
      await authAPI.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      setPwForm({ currentPassword:'', newPassword:'', confirmPassword:'' });
      toast.success('Password changed successfully!');
    } catch (err) { toast.error(err.response?.data?.message || 'Password change failed'); }
    finally { setSavingPw(false); }
  };

  const initials = `${user?.firstName?.[0]||''}${user?.lastName?.[0]||''}`.toUpperCase();
  const TABS = [
    { id:'profile',  label:'Profile' },
    { id:'password', label:'Password' },
    { id:'notifications', label:'Notifications' },
  ];

  return (
    <DashboardLayout title="Settings">
      <div style={{ display:'grid', gridTemplateColumns:'220px 1fr', gap:24, alignItems:'start' }}>
        {/* Side nav */}
        <div style={{ background:'white', borderRadius:14, border:'1px solid #e2d9c5', overflow:'hidden' }}>
          {TABS.map(tab => (
            <div key={tab.id} onClick={()=>setActiveTab(tab.id)} style={{ padding:'13px 18px', borderBottom:'1px solid #f0ece0', cursor:'pointer', fontSize:'0.875rem', fontWeight:activeTab===tab.id?700:500, color:activeTab===tab.id?'#0f1729':'#718096', borderLeft:activeTab===tab.id?'3px solid #c8a96e':'3px solid transparent', background:activeTab===tab.id?'rgba(200,169,110,0.05)':'transparent', transition:'0.15s' }}>
              {tab.label}
            </div>
          ))}
        </div>

        {/* Content */}
        <div style={{ background:'white', borderRadius:16, border:'1px solid #e2d9c5', padding:32 }}>
          {activeTab === 'profile' && (
            <>
              <h3 style={{ marginBottom:24, fontSize:'1.1rem' }}>Profile Information</h3>
              <div style={{ display:'flex', gap:20, marginBottom:28, alignItems:'center' }}>
                <div className="avatar avatar-xl">{initials}</div>
                <div>
                  <div style={{ fontWeight:700, fontSize:'1.1rem', color:'#0f1729' }}>{user?.firstName} {user?.lastName}</div>
                  <div style={{ fontSize:'0.8rem', color:'#718096', marginTop:2 }}>{user?.email}</div>
                  <div style={{ display:'flex', gap:8, marginTop:8 }}>
                    <span className="badge badge-gold" style={{ textTransform:'capitalize' }}>{user?.role}</span>
                    <span className="badge badge-muted" style={{ textTransform:'capitalize' }}>{user?.subscription?.plan||'free'} plan</span>
                    {user?.emailVerified && <span className="badge badge-success">✓ Verified</span>}
                  </div>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group"><label className="form-label">First Name</label><input className="form-control" value={form.firstName} onChange={e=>setForm(f=>({...f,firstName:e.target.value}))} /></div>
                <div className="form-group"><label className="form-label">Last Name</label><input className="form-control" value={form.lastName} onChange={e=>setForm(f=>({...f,lastName:e.target.value}))} /></div>
              </div>
              <div className="form-group"><label className="form-label">Email Address</label><input className="form-control" type="email" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} /></div>
              <div className="form-group"><label className="form-label">Phone Number</label><input className="form-control" type="tel" value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))} placeholder="+1 (555) 000-0000" /></div>
              <div style={{ display:'flex', gap:12 }}>
                <button onClick={handleSaveProfile} className={`btn btn-primary ${saving?'btn-loading':''}`} disabled={saving}>{!saving&&'Save Changes'}</button>
                <button onClick={()=>setForm({firstName:user?.firstName||'',lastName:user?.lastName||'',email:user?.email||'',phone:user?.phone||''})} className="btn btn-ghost">Reset</button>
              </div>
            </>
          )}

          {activeTab === 'password' && (
            <>
              <h3 style={{ marginBottom:24, fontSize:'1.1rem' }}>Change Password</h3>
              <div className="form-group"><label className="form-label">Current Password</label><input className="form-control" type="password" value={pwForm.currentPassword} onChange={e=>setPwForm(f=>({...f,currentPassword:e.target.value}))} /></div>
              <div className="form-group"><label className="form-label">New Password</label><input className="form-control" type="password" value={pwForm.newPassword} onChange={e=>setPwForm(f=>({...f,newPassword:e.target.value}))} placeholder="At least 8 characters" /></div>
              <div className="form-group"><label className="form-label">Confirm New Password</label><input className="form-control" type="password" value={pwForm.confirmPassword} onChange={e=>setPwForm(f=>({...f,confirmPassword:e.target.value}))} /></div>
              <button onClick={handleChangePassword} className={`btn btn-primary ${savingPw?'btn-loading':''}`} disabled={savingPw}>{!savingPw&&'Update Password'}</button>
            </>
          )}

          {activeTab === 'notifications' && (
            <>
              <h3 style={{ marginBottom:24, fontSize:'1.1rem' }}>Notification Preferences</h3>
              {[
                { label:'Document signature requests',  desc:'Get notified when someone sends a document for your signature' },
                { label:'Document signed',              desc:'Get notified when all parties have signed a document' },
                { label:'Booking confirmations',        desc:'Get notified when a lawyer confirms your consultation' },
                { label:'Booking reminders',            desc:'Get reminded 24 hours before a scheduled consultation' },
                { label:'New messages',                 desc:'Get notified when you receive a new chat message' },
                { label:'Subscription updates',        desc:'Get notified about plan changes and renewals' },
              ].map((item,i) => (
                <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'14px 0', borderBottom:'1px solid #f0ece0' }}>
                  <div>
                    <div style={{ fontWeight:600, fontSize:'0.875rem', color:'#0f1729' }}>{item.label}</div>
                    <div style={{ fontSize:'0.78rem', color:'#718096', marginTop:2 }}>{item.desc}</div>
                  </div>
                  <label style={{ position:'relative', display:'inline-block', width:44, height:24, cursor:'pointer', flexShrink:0 }}>
                    <input type="checkbox" defaultChecked style={{ opacity:0, width:0, height:0 }} />
                    <span style={{ position:'absolute', inset:0, background:'#c8a96e', borderRadius:100, transition:'0.3s' }}>
                      <span style={{ position:'absolute', width:18, height:18, background:'white', borderRadius:'50%', top:3, left:23, transition:'0.3s', boxShadow:'0 1px 3px rgba(0,0,0,0.2)' }} />
                    </span>
                  </label>
                </div>
              ))}
              <button className="btn btn-primary" style={{ marginTop:20 }}>Save Preferences</button>
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default BusinessReg;
