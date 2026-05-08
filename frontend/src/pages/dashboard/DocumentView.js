import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/shared/DashboardLayout';
import { documentsAPI, esignAPI } from '../../utils/api';
import toast from 'react-hot-toast';

export default function DocumentView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doc, setDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('preview');
  const [showSendModal, setShowSendModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [signers, setSigners] = useState([{ name: '', email: '', role: 'signer' }]);
  const [shareEmail, setShareEmail] = useState('');
  const [sharePermission, setSharePermission] = useState('view');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    documentsAPI.get(id).then(({ data }) => setDoc(data.data.document))
      .catch(() => navigate('/dashboard/documents'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSendForSignature = async () => {
    if (signers.some(s => !s.name || !s.email)) { toast.error('Fill all signer fields'); return; }
    setActionLoading(true);
    try {
      await esignAPI.sendForSignature(id, { signers, expiresIn: 30 });
      toast.success('Document sent for signature!');
      setShowSendModal(false);
      setDoc(prev => ({ ...prev, status: 'pending-signature' }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send');
    } finally { setActionLoading(false); }
  };

  const handleShare = async () => {
    if (!shareEmail) { toast.error('Enter an email address'); return; }
    setActionLoading(true);
    try {
      await documentsAPI.share(id, { email: shareEmail, permission: sharePermission });
      toast.success('Document shared!');
      setShowShareModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to share');
    } finally { setActionLoading(false); }
  };

  const handleExportPDF = async () => {
    try {
      const { data } = await documentsAPI.exportPDF(id);
      const url = URL.createObjectURL(new Blob([data], { type: 'application/pdf' }));
      const a = document.createElement('a'); a.href = url; a.download = `${doc.title}.pdf`; a.click();
      URL.revokeObjectURL(url);
      toast.success('PDF downloaded');
    } catch { toast.error('Export failed'); }
  };

  const statusColors = { draft: '#718096', 'pending-signature': '#d97706', 'partially-signed': '#2b6cb0', completed: '#276749', declined: '#c53030' };

  if (loading) return <DashboardLayout title="Document"><div style={{ textAlign: 'center', padding: 60 }}>Loading...</div></DashboardLayout>;

  return (
    <DashboardLayout title={doc?.title || 'Document'}>
      {/* Header actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={() => navigate('/dashboard/documents')} className="btn btn-ghost btn-sm">← Back</button>
          <div style={{ padding: '4px 12px', borderRadius: 100, background: statusColors[doc.status] + '20', color: statusColors[doc.status], fontSize: '0.8rem', fontWeight: 700, textTransform: 'capitalize' }}>
            ● {doc.status?.replace(/-/g, ' ')}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={handleExportPDF} className="btn btn-ghost btn-sm">⬇ Export PDF</button>
          <button onClick={() => setShowShareModal(true)} className="btn btn-ghost btn-sm">🔗 Share</button>
          {['draft', 'partially-signed'].includes(doc.status) && (
            <button onClick={() => setShowSendModal(true)} className="btn btn-primary btn-sm">✍️ Send for Signature</button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="tab-nav">
        {['preview', 'signatures', 'audit-trail', 'info'].map(t => (
          <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)} style={{ textTransform: 'capitalize' }}>{t.replace('-', ' ')}</button>
        ))}
      </div>

      {/* Preview */}
      {tab === 'preview' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 24, alignItems: 'start' }}>
          <div style={{ background: 'white', borderRadius: 16, border: '1px solid #e2d9c5', padding: '48px 56px', minHeight: 600 }}>
            <div style={{ textAlign: 'center', marginBottom: 32, paddingBottom: 24, borderBottom: '2px solid #0f1729' }}>
              <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.25rem', fontWeight: 800, color: '#c8a96e' }}>LEXOVA LEGAL</div>
            </div>
            <div dangerouslySetInnerHTML={{ __html: doc.content }} style={{ lineHeight: 1.8, color: '#2d3748', fontSize: '0.95rem' }} />
          </div>
          <div style={{ background: 'white', borderRadius: 16, border: '1px solid #e2d9c5', padding: 20, position: 'sticky', top: 24 }}>
            <h3 style={{ fontSize: '0.9rem', marginBottom: 16 }}>Document Details</h3>
            {[['Created', new Date(doc.createdAt).toLocaleDateString()], ['Modified', new Date(doc.updatedAt).toLocaleDateString()], ['Category', doc.category || '—'], ['Version', `v${doc.version || 1}`]].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', padding: '8px 0', borderBottom: '1px solid #f0ece0' }}>
                <span style={{ color: '#718096' }}>{k}</span>
                <span style={{ fontWeight: 600, color: '#0f1729', textTransform: 'capitalize' }}>{v}</span>
              </div>
            ))}
            {doc.sharedWith?.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#718096', marginBottom: 8, textTransform: 'uppercase' }}>Shared with</div>
                {doc.sharedWith.map((s, i) => <div key={i} style={{ fontSize: '0.8rem', color: '#0f1729', padding: '4px 0' }}>📧 {s.email} <span style={{ color: '#718096' }}>({s.permission})</span></div>)}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Signatures */}
      {tab === 'signatures' && (
        <div style={{ background: 'white', borderRadius: 16, border: '1px solid #e2d9c5', padding: 32 }}>
          <h3 style={{ marginBottom: 20 }}>Signature Status</h3>
          {!doc.signatures?.length ? (
            <div className="empty-state">
              <div style={{ fontSize: '2rem', marginBottom: 12 }}>✍️</div>
              <p>No signatures requested yet.</p>
              <button onClick={() => setShowSendModal(true)} className="btn btn-primary" style={{ marginTop: 12 }}>Send for Signature</button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {doc.signatures.map((sig, i) => (
                <div key={i} style={{ border: '1px solid #e2d9c5', borderRadius: 12, padding: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{ width: 44, height: 44, borderRadius: '50%', background: sig.status === 'signed' ? '#f0fff4' : '#fffbeb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem' }}>
                    {sig.status === 'signed' ? '✅' : sig.status === 'declined' ? '❌' : sig.status === 'viewed' ? '👀' : '⏳'}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f1729' }}>{sig.signerName}</div>
                    <div style={{ fontSize: '0.8rem', color: '#718096' }}>{sig.signerEmail}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className={`badge ${sig.status === 'signed' ? 'badge-success' : sig.status === 'declined' ? 'badge-danger' : 'badge-warning'}`}>{sig.status}</span>
                    {sig.signedAt && <div style={{ fontSize: '0.75rem', color: '#718096', marginTop: 4 }}>{new Date(sig.signedAt).toLocaleString()}</div>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Audit Trail */}
      {tab === 'audit-trail' && (
        <div style={{ background: 'white', borderRadius: 16, border: '1px solid #e2d9c5', padding: 32 }}>
          <h3 style={{ marginBottom: 20 }}>Audit Trail</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {(doc.auditTrail || []).map((event, i) => (
              <div key={i} style={{ display: 'flex', gap: 16, paddingBottom: 20, position: 'relative' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#f0ece0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.875rem', flexShrink: 0 }}>
                    {{'created':'📝','viewed':'👁','signed':'✍️','shared':'🔗','downloaded':'⬇','completed':'✅','declined':'❌','sent-for-signature':'📧','edited':'✏️'}[event.action] || '●'}
                  </div>
                  {i < (doc.auditTrail.length - 1) && <div style={{ width: 2, flex: 1, background: '#e2d9c5', marginTop: 8 }} />}
                </div>
                <div style={{ flex: 1, paddingTop: 6 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem', color: '#0f1729', textTransform: 'capitalize' }}>{event.action?.replace(/-/g, ' ')}</div>
                  {event.actorName && <div style={{ fontSize: '0.8rem', color: '#718096' }}>{event.actorName} ({event.actorEmail})</div>}
                  <div style={{ fontSize: '0.75rem', color: '#a0aec0', marginTop: 2 }}>{new Date(event.timestamp).toLocaleString()}</div>
                  {event.ipAddress && <div style={{ fontSize: '0.7rem', color: '#cbd5e0', fontFamily: 'monospace' }}>IP: {event.ipAddress}</div>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Info tab */}
      {tab === 'info' && (
        <div style={{ background: 'white', borderRadius: 16, border: '1px solid #e2d9c5', padding: 32 }}>
          <h3 style={{ marginBottom: 20 }}>Document Information</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 20 }}>
            {[['Title', doc.title], ['Status', doc.status], ['Category', doc.category], ['Version', doc.version], ['Created', new Date(doc.createdAt).toLocaleString()], ['Last Modified', new Date(doc.updatedAt).toLocaleString()], ['Owner', doc.owner?.firstName + ' ' + doc.owner?.lastName], ['Template', doc.template?.name || 'Custom']].map(([k, v]) => (
              <div key={k} style={{ borderBottom: '1px solid #f0ece0', paddingBottom: 12 }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#718096', textTransform: 'uppercase', marginBottom: 4 }}>{k}</div>
                <div style={{ fontSize: '0.9rem', color: '#0f1729', textTransform: 'capitalize' }}>{v || '—'}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Send for Signature Modal */}
      {showSendModal && (
        <div className="modal-overlay" onClick={() => setShowSendModal(false)}>
          <div className="modal" style={{ maxWidth: 560 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Send for E-Signature</h3>
              <button className="modal-close" onClick={() => setShowSendModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <p style={{ color: '#718096', fontSize: '0.875rem', marginBottom: 20 }}>Add people who need to sign this document.</p>
              {signers.map((s, i) => (
                <div key={i} style={{ border: '1px solid #e2d9c5', borderRadius: 10, padding: 16, marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#718096' }}>Signer {i + 1}</div>
                    {signers.length > 1 && <button onClick={() => setSigners(signers.filter((_, j) => j !== i))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#c53030', fontSize: '0.8rem' }}>Remove</button>}
                  </div>
                  <div className="form-row">
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Full Name</label>
                      <input className="form-control" placeholder="Jane Smith" value={s.name} onChange={e => { const ns = [...signers]; ns[i].name = e.target.value; setSigners(ns); }} />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Email</label>
                      <input className="form-control" type="email" placeholder="jane@example.com" value={s.email} onChange={e => { const ns = [...signers]; ns[i].email = e.target.value; setSigners(ns); }} />
                    </div>
                  </div>
                </div>
              ))}
              <button onClick={() => setSigners([...signers, { name: '', email: '', role: 'signer' }])} className="btn btn-ghost btn-sm">+ Add Another Signer</button>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowSendModal(false)}>Cancel</button>
              <button className={`btn btn-primary ${actionLoading ? 'btn-loading' : ''}`} onClick={handleSendForSignature} disabled={actionLoading}>{!actionLoading && '📧 Send for Signature'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Share Modal */}
      {showShareModal && (
        <div className="modal-overlay" onClick={() => setShowShareModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>Share Document</h3><button className="modal-close" onClick={() => setShowShareModal(false)}>✕</button></div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input className="form-control" type="email" placeholder="recipient@example.com" value={shareEmail} onChange={e => setShareEmail(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Permission</label>
                <select className="form-control" value={sharePermission} onChange={e => setSharePermission(e.target.value)}>
                  <option value="view">View only</option>
                  <option value="edit">Can edit</option>
                  <option value="sign">Can sign</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowShareModal(false)}>Cancel</button>
              <button className={`btn btn-primary ${actionLoading ? 'btn-loading' : ''}`} onClick={handleShare} disabled={actionLoading}>{!actionLoading && '🔗 Share'}</button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
