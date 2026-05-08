import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import DashboardLayout from '../../components/shared/DashboardLayout';
import { templatesAPI, documentsAPI } from '../../utils/api';
import toast from 'react-hot-toast';

const SAMPLE_TEMPLATES = [
  { _id: 't1', name: 'LLC Operating Agreement', category: 'business', icon: '🏢', description: 'Comprehensive operating agreement for single or multi-member LLCs', estimatedTime: '10-15 min', requiredPlan: 'free', fields: [{ id: 'llc_name', label: 'LLC Name', type: 'text', required: true }, { id: 'state', label: 'State of Formation', type: 'select', options: [{ label: 'California', value: 'CA' }, { label: 'Delaware', value: 'DE' }, { label: 'New York', value: 'NY' }, { label: 'Texas', value: 'TX' }, { label: 'Florida', value: 'FL' }], required: true }, { id: 'members', label: 'Number of Members', type: 'select', options: [{ label: 'Single Member', value: '1' }, { label: 'Multi-Member', value: '2+' }], required: true }, { id: 'manager_name', label: 'Managing Member Name', type: 'text', required: true }, { id: 'principal_address', label: 'Principal Office Address', type: 'textarea', required: true }, { id: 'effective_date', label: 'Effective Date', type: 'date', required: true }, { id: 'capital_contribution', label: 'Initial Capital Contribution ($)', type: 'number' }] },
  { _id: 't2', name: 'Non-Disclosure Agreement (NDA)', category: 'business', icon: '🔒', description: 'Mutual or one-way NDA to protect confidential information', estimatedTime: '5-8 min', requiredPlan: 'free', fields: [{ id: 'party1_name', label: 'Disclosing Party Name', type: 'text', required: true }, { id: 'party2_name', label: 'Receiving Party Name', type: 'text', required: true }, { id: 'effective_date', label: 'Effective Date', type: 'date', required: true }, { id: 'duration', label: 'Duration (years)', type: 'select', options: [{ label: '1 year', value: '1' }, { label: '2 years', value: '2' }, { label: '3 years', value: '3' }, { label: '5 years', value: '5' }] }, { id: 'governing_law', label: 'Governing State Law', type: 'text', required: true }, { id: 'purpose', label: 'Purpose of Disclosure', type: 'textarea', required: true }] },
  { _id: 't3', name: 'Residential Lease Agreement', category: 'real-estate', icon: '🏠', description: 'Standard residential lease for landlords and tenants', estimatedTime: '12-18 min', requiredPlan: 'free', fields: [{ id: 'landlord_name', label: 'Landlord Name', type: 'text', required: true }, { id: 'tenant_name', label: 'Tenant Name(s)', type: 'text', required: true }, { id: 'property_address', label: 'Property Address', type: 'textarea', required: true }, { id: 'rent_amount', label: 'Monthly Rent ($)', type: 'number', required: true }, { id: 'security_deposit', label: 'Security Deposit ($)', type: 'number' }, { id: 'lease_start', label: 'Lease Start Date', type: 'date', required: true }, { id: 'lease_end', label: 'Lease End Date', type: 'date', required: true }, { id: 'rent_due_day', label: 'Rent Due Day of Month', type: 'number' }] },
  { _id: 't4', name: 'Last Will & Testament', category: 'estate-planning', icon: '📜', description: 'Comprehensive will to distribute your assets', estimatedTime: '15-20 min', requiredPlan: 'basic', fields: [{ id: 'testator_name', label: 'Your Full Legal Name', type: 'text', required: true }, { id: 'testator_state', label: 'Your State', type: 'text', required: true }, { id: 'executor_name', label: 'Executor Name', type: 'text', required: true }, { id: 'executor_address', label: 'Executor Address', type: 'textarea' }, { id: 'primary_beneficiary', label: 'Primary Beneficiary', type: 'text', required: true }, { id: 'specific_bequests', label: 'Specific Bequests (describe)', type: 'textarea' }, { id: 'guardian_name', label: 'Guardian for Minor Children (if any)', type: 'text' }] },
  { _id: 't5', name: 'Independent Contractor Agreement', category: 'employment', icon: '💼', description: 'Freelance/contractor agreement with IP assignment', estimatedTime: '8-12 min', requiredPlan: 'free', fields: [{ id: 'client_name', label: 'Client Company Name', type: 'text', required: true }, { id: 'contractor_name', label: 'Contractor Name', type: 'text', required: true }, { id: 'services', label: 'Services to be Provided', type: 'textarea', required: true }, { id: 'compensation', label: 'Compensation Rate', type: 'text', required: true }, { id: 'payment_schedule', label: 'Payment Schedule', type: 'select', options: [{ label: 'Upon completion', value: 'completion' }, { label: 'Monthly', value: 'monthly' }, { label: 'Bi-weekly', value: 'biweekly' }, { label: 'Hourly', value: 'hourly' }] }, { id: 'start_date', label: 'Start Date', type: 'date', required: true }, { id: 'governing_state', label: 'Governing State', type: 'text', required: true }] },
  { _id: 't6', name: 'Durable Power of Attorney', category: 'estate-planning', icon: '⚖️', description: 'Grant legal authority to act on your behalf', estimatedTime: '8-10 min', requiredPlan: 'basic', fields: [{ id: 'principal_name', label: 'Principal (Your) Name', type: 'text', required: true }, { id: 'agent_name', label: 'Agent Name', type: 'text', required: true }, { id: 'agent_address', label: 'Agent Address', type: 'textarea', required: true }, { id: 'powers', label: 'Powers Granted', type: 'select', options: [{ label: 'General (all financial)', value: 'general' }, { label: 'Limited (specific)', value: 'limited' }, { label: 'Healthcare only', value: 'healthcare' }] }, { id: 'effective_date', label: 'Effective Date', type: 'date', required: true }] },
];

const CATEGORIES = ['all', 'business', 'real-estate', 'estate-planning', 'employment', 'family', 'intellectual-property'];

export default function CreateDocument() {
  const [step, setStep] = useState(1); // 1: pick template, 2: fill form, 3: preview
  const [templates, setTemplates] = useState(SAMPLE_TEMPLATES);
  const [selected, setSelected] = useState(null);
  const [formData, setFormData] = useState({});
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    // Also try to load from API
    templatesAPI.list({ limit: 50 }).then(({ data }) => {
      if (data.data.templates?.length > 0) setTemplates([...SAMPLE_TEMPLATES, ...data.data.templates]);
    }).catch(() => {});

    const templateId = searchParams.get('template');
    if (templateId) {
      const tpl = SAMPLE_TEMPLATES.find(t => t._id === templateId);
      if (tpl) { setSelected(tpl); setDocTitle(tpl.name); setStep(2); }
    }
  }, []);

  const filtered = templates.filter(t => {
    if (category !== 'all' && t.category !== category) return false;
    if (search && !t.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleFieldChange = (fieldId, value) => {
    setFormData(prev => ({ ...prev, [fieldId]: value }));
  };

  const isFieldVisible = (field) => {
    if (!field.conditionalLogic?.enabled) return true;
    const { conditions, action, logic } = field.conditionalLogic;
    const results = conditions.map(c => {
      const val = formData[c.fieldId];
      switch (c.operator) {
        case 'equals': return val === c.value;
        case 'notEquals': return val !== c.value;
        case 'contains': return String(val).includes(c.value);
        case 'isEmpty': return !val;
        case 'isNotEmpty': return !!val;
        default: return true;
      }
    });
    const passes = logic === 'OR' ? results.some(Boolean) : results.every(Boolean);
    return action === 'show' ? passes : !passes;
  };

  const generateContent = () => {
    if (!selected) return '';
    let content = `<h1>${docTitle || selected.name}</h1>\n\n`;
    content += `<p><strong>Generated:</strong> ${new Date().toLocaleDateString()}</p>\n\n`;
    selected.fields?.filter(f => isFieldVisible(f)).forEach(field => {
      const val = formData[field.id];
      if (val) content += `<p><strong>${field.label}:</strong> ${val}</p>\n`;
    });
    content += `\n<hr/>\n<p><em>This document was generated by Lexova Legal Platform. Please review with a qualified attorney before signing.</em></p>`;
    return content;
  };

  const handleSave = async () => {
    if (!docTitle.trim()) { toast.error('Please enter a document title'); return; }
    setLoading(true);
    try {
      const { data } = await documentsAPI.create({
        title: docTitle, templateId: selected?._id,
        formData, content: generateContent(),
        description: selected?.description
      });
      toast.success('Document created!');
      navigate(`/dashboard/documents/${data.data.document._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create document');
    } finally { setLoading(false); }
  };

  const renderField = (field) => {
    if (!isFieldVisible(field)) return null;
    const val = formData[field.id] || '';
    const props = { id: field.id, className: 'form-control', value: val, onChange: e => handleFieldChange(field.id, e.target.value), placeholder: field.placeholder, required: field.required };
    let input;
    if (field.type === 'select') {
      input = <select {...props}><option value="">Select...</option>{field.options?.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select>;
    } else if (field.type === 'textarea') {
      input = <textarea {...props} style={{ minHeight: 80 }} />;
    } else if (field.type === 'date') {
      input = <input type="date" {...props} />;
    } else if (field.type === 'number') {
      input = <input type="number" {...props} />;
    } else {
      input = <input type={field.type === 'email' ? 'email' : 'text'} {...props} />;
    }
    return (
      <div key={field.id} className="form-group">
        <label className="form-label" htmlFor={field.id}>{field.label}{field.required && <span style={{ color: '#c53030' }}> *</span>}</label>
        {input}
        {field.helpText && <div style={{ fontSize: '0.75rem', color: '#718096', marginTop: 4 }}>{field.helpText}</div>}
      </div>
    );
  };

  return (
    <DashboardLayout title="Create Document">
      {/* Steps */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 32 }}>
        {['Choose Template', 'Fill Details', 'Preview & Save'].map((s, i) => (
          <React.Fragment key={s}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: step > i + 1 ? '#276749' : step === i + 1 ? '#0f1729' : '#e2d9c5', color: step > i + 1 ? 'white' : step === i + 1 ? '#c8a96e' : '#718096', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700 }}>{step > i + 1 ? '✓' : i + 1}</div>
              <span style={{ fontSize: '0.85rem', fontWeight: step === i + 1 ? 700 : 400, color: step === i + 1 ? '#0f1729' : '#718096' }}>{s}</span>
            </div>
            {i < 2 && <div style={{ flex: 1, height: 1, background: '#e2d9c5' }} />}
          </React.Fragment>
        ))}
      </div>

      {/* Step 1: Template Picker */}
      {step === 1 && (
        <>
          <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
            <div className="search-bar" style={{ flex: 1 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
              <input className="form-control" placeholder="Search templates..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 42 }} />
            </div>
          </div>
          <div className="filter-bar">
            {CATEGORIES.map(c => <button key={c} className={`filter-chip ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)} style={{ textTransform: 'capitalize' }}>{c === 'all' ? 'All Templates' : c.replace(/-/g, ' ')}</button>)}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
            {filtered.map(tpl => (
              <div key={tpl._id} onClick={() => { setSelected(tpl); setDocTitle(tpl.name); setStep(2); }}
                style={{ background: 'white', border: `2px solid ${selected?._id === tpl._id ? '#c8a96e' : '#e2d9c5'}`, borderRadius: 14, padding: 24, cursor: 'pointer', transition: '0.2s' }}
                onMouseEnter={e => e.currentTarget.style.borderColor = '#c8a96e'}
                onMouseLeave={e => { if (selected?._id !== tpl._id) e.currentTarget.style.borderColor = '#e2d9c5'; }}>
                <div style={{ fontSize: '2rem', marginBottom: 14 }}>{tpl.icon}</div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0f1729', marginBottom: 6 }}>{tpl.name}</div>
                <div style={{ fontSize: '0.8rem', color: '#718096', marginBottom: 12 }}>{tpl.description}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.75rem', color: '#718096' }}>⏱ {tpl.estimatedTime}</span>
                  <span className={`badge ${tpl.requiredPlan === 'free' ? 'badge-success' : 'badge-gold'}`} style={{ fontSize: '0.7rem' }}>{tpl.requiredPlan}</span>
                </div>
              </div>
            ))}
            {/* Blank document */}
            <div onClick={() => { setSelected({ _id: 'blank', name: 'Blank Document', fields: [] }); setDocTitle('Untitled Document'); setStep(2); }}
              style={{ background: 'white', border: '2px dashed #e2d9c5', borderRadius: 14, padding: 24, cursor: 'pointer', transition: '0.2s', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 160, textAlign: 'center' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = '#c8a96e'}
              onMouseLeave={e => e.currentTarget.style.borderColor = '#e2d9c5'}>
              <div style={{ fontSize: '2rem', marginBottom: 12 }}>✏️</div>
              <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0f1729' }}>Blank Document</div>
              <div style={{ fontSize: '0.8rem', color: '#718096', marginTop: 4 }}>Start from scratch</div>
            </div>
          </div>
        </>
      )}

      {/* Step 2: Fill form */}
      {step === 2 && selected && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 24, alignItems: 'start' }}>
          <div style={{ background: 'white', borderRadius: 16, border: '1px solid #e2d9c5', padding: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28, paddingBottom: 20, borderBottom: '1px solid #e2d9c5' }}>
              <span style={{ fontSize: '2rem' }}>{selected.icon}</span>
              <div>
                <h2 style={{ fontSize: '1.25rem', margin: 0 }}>{selected.name}</h2>
                {selected.description && <p style={{ fontSize: '0.8rem', color: '#718096', marginTop: 4 }}>{selected.description}</p>}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Document Title <span style={{ color: '#c53030' }}>*</span></label>
              <input className="form-control" value={docTitle} onChange={e => setDocTitle(e.target.value)} placeholder="Enter document title" />
            </div>
            {selected.fields?.map(renderField)}
            {selected._id === 'blank' && (
              <div className="form-group">
                <label className="form-label">Document Content</label>
                <textarea className="form-control" style={{ minHeight: 300 }} placeholder="Enter your document content here..." onChange={e => handleFieldChange('content', e.target.value)} />
              </div>
            )}
          </div>
          {/* Sidebar */}
          <div style={{ position: 'sticky', top: 24 }}>
            <div style={{ background: 'white', borderRadius: 16, border: '1px solid #e2d9c5', padding: 24, marginBottom: 16 }}>
              <h3 style={{ fontSize: '1rem', marginBottom: 16 }}>Document Info</h3>
              {[['Template', selected.name], ['Category', selected.category], ['Est. Time', selected.estimatedTime]].filter(([, v]) => v).map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: 8 }}>
                  <span style={{ color: '#718096' }}>{k}</span>
                  <span style={{ fontWeight: 600, color: '#0f1729', textTransform: 'capitalize' }}>{v}</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button onClick={() => setStep(3)} className="btn btn-dark btn-full btn-lg">Preview Document</button>
              <button onClick={handleSave} className={`btn btn-primary btn-full ${loading ? 'btn-loading' : ''}`} disabled={loading}>{!loading && 'Save & Continue'}</button>
              <button onClick={() => setStep(1)} className="btn btn-ghost btn-full">← Back to Templates</button>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Preview */}
      {step === 3 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24, alignItems: 'start' }}>
          <div style={{ background: 'white', borderRadius: 16, border: '1px solid #e2d9c5', padding: 48 }}>
            <div style={{ textAlign: 'center', marginBottom: 32, paddingBottom: 24, borderBottom: '2px solid #0f1729' }}>
              <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.5rem', fontWeight: 800, color: '#c8a96e' }}>LEXOVA</div>
              <div style={{ fontSize: '0.75rem', color: '#718096', marginTop: 4 }}>Legal Document Platform</div>
            </div>
            <div dangerouslySetInnerHTML={{ __html: generateContent() }} style={{ lineHeight: 1.8, color: '#2d3748' }} />
          </div>
          <div style={{ position: 'sticky', top: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ background: 'white', borderRadius: 16, border: '1px solid #e2d9c5', padding: 24 }}>
              <h3 style={{ fontSize: '1rem', marginBottom: 16 }}>Ready to save?</h3>
              <p style={{ fontSize: '0.85rem', color: '#718096' }}>Review your document above. You can edit it anytime after saving.</p>
            </div>
            <button onClick={handleSave} className={`btn btn-primary btn-full btn-lg ${loading ? 'btn-loading' : ''}`} disabled={loading}>{!loading && '💾 Save Document'}</button>
            <button onClick={() => setStep(2)} className="btn btn-ghost btn-full">← Edit Details</button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
