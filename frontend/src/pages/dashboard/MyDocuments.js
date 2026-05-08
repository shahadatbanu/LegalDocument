import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/shared/DashboardLayout';
import { documentsAPI } from '../../utils/api';
import toast from 'react-hot-toast';

const STATUS_MAP = {
  draft: { label: 'Draft', cls: 'badge-muted' },
  'pending-signature': { label: 'Pending Signature', cls: 'badge-warning' },
  'partially-signed': { label: 'Partially Signed', cls: 'badge-info' },
  completed: { label: 'Completed', cls: 'badge-success' },
  declined: { label: 'Declined', cls: 'badge-danger' },
  archived: { label: 'Archived', cls: 'badge-muted' },
};

export default function MyDocuments() {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [deleteId, setDeleteId] = useState(null);

  const loadDocs = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      const { data } = await documentsAPI.list(params);
      setDocs(data.data.documents || []);
    } catch { toast.error('Failed to load documents'); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadDocs(); }, [search, statusFilter]);

  const handleDelete = async () => {
    try {
      await documentsAPI.delete(deleteId);
      toast.success('Document deleted');
      setDeleteId(null);
      loadDocs();
    } catch { toast.error('Failed to delete'); }
  };

  const handleExport = async (id, title) => {
    try {
      const { data } = await documentsAPI.exportPDF(id);
      const url = URL.createObjectURL(new Blob([data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url; a.download = `${title}.pdf`; a.click();
      URL.revokeObjectURL(url);
      toast.success('PDF downloaded');
    } catch { toast.error('Export failed'); }
  };

  return (
    <DashboardLayout title="My Documents">
      {/* Toolbar */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="search-bar" style={{ flex: 1, minWidth: 200 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          <input className="form-control" placeholder="Search documents..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 42 }} />
        </div>
        <select className="form-control" style={{ width: 180 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          {Object.entries(STATUS_MAP).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <div style={{ display: 'flex', border: '1px solid #e2d9c5', borderRadius: 8, overflow: 'hidden' }}>
          {['grid', 'list'].map(mode => (
            <button key={mode} onClick={() => setViewMode(mode)} style={{ padding: '8px 14px', background: viewMode === mode ? '#0f1729' : 'white', color: viewMode === mode ? 'white' : '#718096', border: 'none', cursor: 'pointer' }}>
              {mode === 'grid' ? '⊞' : '☰'}
            </button>
          ))}
        </div>
        <Link to="/dashboard/documents/create" className="btn btn-primary">+ New Document</Link>
      </div>

      {/* Filter chips */}
      <div className="filter-bar">
        {['', 'draft', 'pending-signature', 'completed'].map(s => (
          <button key={s} className={`filter-chip ${statusFilter === s ? 'active' : ''}`} onClick={() => setStatusFilter(s)}>
            {s === '' ? 'All' : STATUS_MAP[s]?.label || s}
          </button>
        ))}
      </div>

      {/* Content */}
      {loading ? (
        <div className={viewMode === 'grid' ? 'docs-grid' : ''}>
          {[1,2,3,4,5,6].map(i => <div key={i} className="skeleton" style={{ height: viewMode === 'grid' ? 160 : 72, borderRadius: 12 }} />)}
        </div>
      ) : docs.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon" style={{ fontSize: '2rem' }}>📁</div>
          <h3>No documents found</h3>
          <p>{search || statusFilter ? 'Try adjusting your filters' : 'Create your first legal document'}</p>
          <Link to="/dashboard/documents/create" className="btn btn-primary">Create Document</Link>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="docs-grid">
          {docs.map(doc => (
            <div key={doc._id} className="doc-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                <div className="doc-card-icon" style={{ background: '#f0ece0', fontSize: '1.5rem' }}>📄</div>
                <span className={`badge ${STATUS_MAP[doc.status]?.cls || 'badge-muted'}`}>{STATUS_MAP[doc.status]?.label}</span>
              </div>
              <Link to={`/dashboard/documents/${doc._id}`} style={{ textDecoration: 'none' }}>
                <div className="doc-card-title">{doc.title}</div>
              </Link>
              <div className="doc-card-meta" style={{ marginTop: 6 }}>
                {doc.category && <span style={{ textTransform: 'capitalize' }}>{doc.category} • </span>}
                {new Date(doc.updatedAt).toLocaleDateString()}
              </div>
              {doc.signatures?.length > 0 && (
                <div style={{ fontSize: '0.75rem', color: '#718096', marginTop: 8 }}>
                  ✍️ {doc.signatures.filter(s => s.status === 'signed').length}/{doc.signatures.length} signed
                </div>
              )}
              <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                <Link to={`/dashboard/documents/${doc._id}`} className="btn btn-ghost btn-sm" style={{ flex: 1, justifyContent: 'center' }}>Open</Link>
                <button onClick={() => handleExport(doc._id, doc.title)} className="btn btn-ghost btn-sm" title="Export PDF">⬇</button>
                <button onClick={() => setDeleteId(doc._id)} className="btn btn-ghost btn-sm" title="Delete" style={{ color: '#c53030' }}>🗑</button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Document</th><th>Category</th><th>Status</th><th>Last Updated</th><th>Signatures</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {docs.map(doc => (
                <tr key={doc._id}>
                  <td><Link to={`/dashboard/documents/${doc._id}`} style={{ color: '#0f1729', fontWeight: 600, textDecoration: 'none' }}>{doc.title}</Link></td>
                  <td style={{ textTransform: 'capitalize' }}>{doc.category || '—'}</td>
                  <td><span className={`badge ${STATUS_MAP[doc.status]?.cls || 'badge-muted'}`}>{STATUS_MAP[doc.status]?.label}</span></td>
                  <td>{new Date(doc.updatedAt).toLocaleDateString()}</td>
                  <td>{doc.signatures?.length ? `${doc.signatures.filter(s => s.status === 'signed').length}/${doc.signatures.length}` : '—'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <Link to={`/dashboard/documents/${doc._id}`} className="btn btn-ghost btn-sm">View</Link>
                      <button onClick={() => handleExport(doc._id, doc.title)} className="btn btn-ghost btn-sm">PDF</button>
                      <button onClick={() => setDeleteId(doc._id)} className="btn btn-ghost btn-sm" style={{ color: '#c53030' }}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 420 }}>
            <div className="modal-header"><h3>Delete Document</h3></div>
            <div className="modal-body"><p>Are you sure? This action cannot be undone.</p></div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
