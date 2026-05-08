import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/shared/DashboardLayout';
import { documentsAPI, esignAPI } from '../../utils/api';
import toast from 'react-hot-toast';

export default function ESignature() {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('pending');
  const [auditDoc, setAuditDoc] = useState(null);
  const [auditData, setAuditData] = useState(null);

  useEffect(() => {
    documentsAPI.list({ limit: 100 }).then(({ data }) => setDocs(data.data.documents || []))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  const pending = docs.filter(d => d.status === 'pending-signature' || d.status === 'partially-signed');
  const completed = docs.filter(d => d.status === 'completed');
  const declined = docs.filter(d => d.status === 'declined');
  const current = tab === 'pending' ? pending : tab === 'completed' ? completed : declined;

  const loadAudit = async (doc) => {
    try {
      const { data } = await esignAPI.getAuditTrail(doc._id);
      setAuditData(data.data.auditTrail);
      setAuditDoc(doc);
    } catch { toast.error('Could not load audit trail'); }
  };

  const sigStatus = (status) => ({ signed: 'badge-success', declined: 'badge-danger', sent: 'badge-info', pending: 'badge-muted', viewed: 'badge-warning' })[status] || 'badge-muted';

  const DocRow = ({ doc }) => (
    <div style={{ background: 'white', border: '1px solid #e2d9c5', borderRadius: 12, padding: 20, marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div style={{ fontSize: '1.5rem' }}>📄</div>
          <div>
            <Link to={`/dashboard/documents/${doc._id}`} style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0f1729', textDecoration: 'none' }}>{doc.title}</Link>
            <div style={{ fontSize: '0.75rem', color: '#718096', marginTop: 2 }}>
              {doc.expiresAt && `Expires: ${new Date(doc.expiresAt).toLocaleDateString()}`}
              {doc.completedAt && `Completed: ${new Date(doc.completedAt).toLocaleDateString()}`}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => loadAudit(doc)} className="btn btn-ghost btn-sm">📋 Audit</button>
          <Link to={`/dashboard/documents/${doc._id}`} className="btn btn-ghost btn-sm">View</Link>
        </div>
      </div>
      {/* Signer pipeline */}
      {doc.signatures?.length > 0 && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {doc.signatures.map((sig, i) => (
            <div key={i} style={{ border: '1px solid #e2d9c5', borderRadius: 8, padding: '6px 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: sig.status === 'signed' ? '#276749' : sig.status === 'declined' ? '#c53030' : '#d97706' }} />
              <div>
                <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#0f1729' }}>{sig.signerName}</div>
                <div style={{ fontSize: '0.7rem' }}><span className={`badge ${sigStatus(sig.status)}`}>{sig.status}</span></div>
              </div>
            </div>
          ))}
        </div>
      )}
      {/* Progress bar */}
      {doc.signatures?.length > 0 && (
        <div style={{ marginTop: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#718096', marginBottom: 4 }}>
            <span>{doc.signatures.filter(s => s.status === 'signed').length} of {doc.signatures.length} signed</span>
            <span>{Math.round(doc.signatures.filter(s => s.status === 'signed').length / doc.signatures.length * 100)}%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${doc.signatures.filter(s => s.status === 'signed').length / doc.signatures.length * 100}%` }} />
          </div>
        </div>
      )}
    </div>
  );

  return (
    <DashboardLayout title="E-Signatures">
      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom: 28 }}>
        {[
          { label: 'Awaiting Signature', value: pending.length, icon: '⏳', color: '#d97706' },
          { label: 'Completed', value: completed.length, icon: '✅', color: '#276749' },
          { label: 'Declined', value: declined.length, icon: '❌', color: '#c53030' },
          { label: 'Total Sent', value: docs.filter(d => d.signatures?.length > 0).length, icon: '📧', color: '#2b6cb0' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div><div className="stat-card-label">{s.label}</div><div className="stat-card-value">{s.value}</div></div>
              <div style={{ fontSize: '1.75rem' }}>{s.icon}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div className="tab-nav" style={{ marginBottom: 0 }}>
          {[['pending', `Pending (${pending.length})`], ['completed', `Completed (${completed.length})`], ['declined', `Declined (${declined.length})`]].map(([t, l]) => (
            <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{l}</button>
          ))}
        </div>
        <Link to="/dashboard/documents/create" className="btn btn-primary btn-sm">+ New Document</Link>
      </div>

      {loading ? (
        <div>{[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 120, borderRadius: 12, marginBottom: 12 }} />)}</div>
      ) : current.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon" style={{ fontSize: '2rem' }}>✍️</div>
          <h3>No {tab} documents</h3>
          <p>Documents sent for e-signature will appear here.</p>
          <Link to="/dashboard/documents" className="btn btn-primary" style={{ marginTop: 16 }}>My Documents</Link>
        </div>
      ) : (
        <div>{current.map(doc => <DocRow key={doc._id} doc={doc} />)}</div>
      )}

      {/* Audit Trail Modal */}
      {auditDoc && auditData && (
        <div className="modal-overlay" onClick={() => { setAuditDoc(null); setAuditData(null); }}>
          <div className="modal" style={{ maxWidth: 600 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Audit Trail — {auditDoc.title}</h3>
              <button className="modal-close" onClick={() => { setAuditDoc(null); setAuditData(null); }}>✕</button>
            </div>
            <div className="modal-body" style={{ maxHeight: 480, overflowY: 'auto' }}>
              <div style={{ background: '#f7f3ee', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: '0.75rem', color: '#718096' }}>
                🔒 This audit trail is tamper-evident and legally admissible.
              </div>
              {auditData.map((ev, i) => (
                <div key={i} style={{ display: 'flex', gap: 14, paddingBottom: 16, borderBottom: i < auditData.length - 1 ? '1px solid #f0ece0' : 'none', marginBottom: 16 }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#f0ece0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', flexShrink: 0 }}>
                    {({'created':'📝','viewed':'👁','signed':'✍️','shared':'🔗','downloaded':'⬇','completed':'✅','declined':'❌','sent-for-signature':'📧','edited':'✏️'})[ev.action] || '●'}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.875rem', color: '#0f1729', textTransform: 'capitalize' }}>{ev.action?.replace(/-/g, ' ')}</div>
                    {ev.actorName && <div style={{ fontSize: '0.8rem', color: '#4a5568' }}>{ev.actorName} · {ev.actorEmail}</div>}
                    <div style={{ fontSize: '0.75rem', color: '#718096' }}>{new Date(ev.timestamp).toLocaleString()}</div>
                    {ev.ipAddress && <div style={{ fontSize: '0.7rem', fontFamily: 'monospace', color: '#a0aec0' }}>IP: {ev.ipAddress}</div>}
                  </div>
                </div>
              ))}
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => { setAuditDoc(null); setAuditData(null); }}>Close</button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
