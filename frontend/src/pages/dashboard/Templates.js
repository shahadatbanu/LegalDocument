import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/shared/DashboardLayout';
import { templatesAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

const BUILTIN = [
  { _id: 't1', name: 'LLC Operating Agreement', category: 'business', icon: '🏢', description: 'Multi-member or single-member LLC agreement', requiredPlan: 'free', tags: ['LLC','business'], usageCount: 4821, estimatedTime: '10-15 min' },
  { _id: 't2', name: 'Non-Disclosure Agreement', category: 'business', icon: '🔒', description: 'Protect confidential information with NDA', requiredPlan: 'free', tags: ['NDA','confidential'], usageCount: 8240, estimatedTime: '5-8 min' },
  { _id: 't3', name: 'Residential Lease Agreement', category: 'real-estate', icon: '🏠', description: 'Standard residential rental lease', requiredPlan: 'free', tags: ['lease','rental'], usageCount: 6103, estimatedTime: '12-18 min' },
  { _id: 't4', name: 'Last Will & Testament', category: 'estate-planning', icon: '📜', description: 'Comprehensive will for asset distribution', requiredPlan: 'basic', tags: ['will','estate'], usageCount: 3210, estimatedTime: '15-20 min' },
  { _id: 't5', name: 'Independent Contractor Agreement', category: 'employment', icon: '💼', description: 'Freelance/contractor agreement with IP assignment', requiredPlan: 'free', tags: ['contractor','freelance'], usageCount: 5490, estimatedTime: '8-12 min' },
  { _id: 't6', name: 'Durable Power of Attorney', category: 'estate-planning', icon: '⚖️', description: 'Grant legal authority on your behalf', requiredPlan: 'basic', tags: ['POA','power'], usageCount: 2870, estimatedTime: '8-10 min' },
  { _id: 't7', name: 'Commercial Lease Agreement', category: 'real-estate', icon: '🏬', description: 'Office, retail, or warehouse commercial lease', requiredPlan: 'pro', tags: ['commercial','lease'], usageCount: 1920, estimatedTime: '20-25 min' },
  { _id: 't8', name: 'Employment Agreement', category: 'employment', icon: '📋', description: 'Full-time employee contract with benefits', requiredPlan: 'basic', tags: ['employment','HR'], usageCount: 3740, estimatedTime: '10-15 min' },
  { _id: 't9', name: 'Shareholder Agreement', category: 'business', icon: '📊', description: 'Govern shareholder rights and obligations', requiredPlan: 'pro', tags: ['shareholder','corporate'], usageCount: 1230, estimatedTime: '25-35 min' },
  { _id: 't10', name: 'Promissory Note', category: 'finance', icon: '💰', description: 'Written promise to repay a loan', requiredPlan: 'free', tags: ['loan','note'], usageCount: 4120, estimatedTime: '5-8 min' },
  { _id: 't11', name: 'Trademark Assignment Agreement', category: 'intellectual-property', icon: '™️', description: 'Transfer trademark ownership', requiredPlan: 'pro', tags: ['trademark','IP'], usageCount: 890, estimatedTime: '10-15 min' },
  { _id: 't12', name: 'Divorce Settlement Agreement', category: 'family', icon: '👨‍👩‍👧', description: 'Marital property division agreement', requiredPlan: 'pro', tags: ['divorce','family'], usageCount: 2100, estimatedTime: '30-45 min' },
  { _id: 't13', name: 'Service Agreement', category: 'business', icon: '🤝', description: 'General service contract between parties', requiredPlan: 'free', tags: ['service','contract'], usageCount: 7230, estimatedTime: '8-12 min' },
  { _id: 't14', name: 'Living Trust', category: 'estate-planning', icon: '🏛️', description: 'Revocable living trust for estate planning', requiredPlan: 'pro', tags: ['trust','estate'], usageCount: 1540, estimatedTime: '20-30 min' },
  { _id: 't15', name: 'Partnership Agreement', category: 'business', icon: '🤝', description: 'General or limited partnership formation', requiredPlan: 'basic', tags: ['partnership','business'], usageCount: 2340, estimatedTime: '15-20 min' },
  { _id: 't16', name: 'Bill of Sale', category: 'general', icon: '🏷️', description: 'Transfer personal property ownership', requiredPlan: 'free', tags: ['sale','transfer'], usageCount: 5670, estimatedTime: '5-8 min' },
];

const CATEGORIES = [
  { id: 'all', label: 'All Templates', icon: '📚' },
  { id: 'business', label: 'Business', icon: '🏢' },
  { id: 'real-estate', label: 'Real Estate', icon: '🏠' },
  { id: 'employment', label: 'Employment', icon: '💼' },
  { id: 'estate-planning', label: 'Estate Planning', icon: '📜' },
  { id: 'family', label: 'Family Law', icon: '👨‍👩‍👧' },
  { id: 'intellectual-property', label: 'IP & Tech', icon: '💡' },
  { id: 'finance', label: 'Finance', icon: '💰' },
  { id: 'general', label: 'General', icon: '📄' },
];

const PLAN_ORDER = { free: 0, basic: 1, pro: 2, enterprise: 3 };

export default function Templates() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [templates, setTemplates] = useState(BUILTIN);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('popular');
  const userPlanLevel = PLAN_ORDER[user?.subscription?.plan || 'free'];

  useEffect(() => {
    templatesAPI.list({ limit: 100 }).then(({ data }) => {
      if (data.data.templates?.length) setTemplates([...BUILTIN, ...data.data.templates]);
    }).catch(() => {});
  }, []);

  const filtered = templates
    .filter(t => category === 'all' || t.category === category)
    .filter(t => !search || t.name.toLowerCase().includes(search.toLowerCase()) || t.tags?.some(tag => tag.toLowerCase().includes(search.toLowerCase())))
    .sort((a, b) => sort === 'popular' ? (b.usageCount - a.usageCount) : a.name.localeCompare(b.name));

  const canAccess = (tpl) => PLAN_ORDER[tpl.requiredPlan || 'free'] <= userPlanLevel;

  const handleUse = (tpl) => {
    if (!canAccess(tpl)) {
      navigate('/dashboard/subscription');
      return;
    }
    navigate(`/dashboard/documents/create?template=${tpl._id}`);
  };

  return (
    <DashboardLayout title="Legal Templates">
      {/* Search & Sort */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
        <div className="search-bar" style={{ flex: 1 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg>
          <input className="form-control" placeholder="Search templates…" value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 42 }} />
        </div>
        <select className="form-control" style={{ width: 160 }} value={sort} onChange={e => setSort(e.target.value)}>
          <option value="popular">Most Popular</option>
          <option value="alpha">A–Z</option>
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 28, alignItems: 'start' }}>
        {/* Category Sidebar */}
        <div style={{ background: 'white', borderRadius: 14, border: '1px solid #e2d9c5', overflow: 'hidden', position: 'sticky', top: 24 }}>
          {CATEGORIES.map(cat => (
            <button key={cat.id} onClick={() => setCategory(cat.id)}
              style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '13px 18px', background: category === cat.id ? 'rgba(200,169,110,0.1)' : 'transparent', border: 'none', borderLeft: category === cat.id ? '3px solid #c8a96e' : '3px solid transparent', cursor: 'pointer', fontSize: '0.875rem', fontWeight: category === cat.id ? 700 : 500, color: category === cat.id ? '#0f1729' : '#4a5568', transition: '0.15s', textAlign: 'left' }}>
              <span>{cat.icon}</span> {cat.label}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div>
          <div style={{ marginBottom: 16, fontSize: '0.875rem', color: '#718096' }}>{filtered.length} templates found</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
            {filtered.map(tpl => {
              const accessible = canAccess(tpl);
              return (
                <div key={tpl._id} style={{ background: 'white', border: '1.5px solid #e2d9c5', borderRadius: 14, padding: 24, transition: '0.2s', opacity: accessible ? 1 : 0.85, position: 'relative', overflow: 'hidden' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = '#c8a96e'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(200,169,110,0.15)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2d9c5'; e.currentTarget.style.boxShadow = 'none'; }}>
                  {!accessible && (
                    <div style={{ position: 'absolute', top: 14, right: 14, background: '#0f1729', color: '#c8a96e', fontSize: '0.65rem', fontWeight: 700, padding: '3px 10px', borderRadius: 100, textTransform: 'uppercase' }}>
                      🔒 {tpl.requiredPlan}
                    </div>
                  )}
                  <div style={{ fontSize: '2rem', marginBottom: 14 }}>{tpl.icon}</div>
                  <h3 style={{ fontSize: '0.95rem', marginBottom: 6 }}>{tpl.name}</h3>
                  <p style={{ fontSize: '0.8rem', color: '#718096', marginBottom: 14, lineHeight: 1.5 }}>{tpl.description}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <span style={{ fontSize: '0.75rem', color: '#718096' }}>⏱ {tpl.estimatedTime}</span>
                    <span style={{ fontSize: '0.75rem', color: '#718096' }}>📊 {tpl.usageCount?.toLocaleString()} uses</span>
                  </div>
                  <button onClick={() => handleUse(tpl)} className="btn btn-full"
                    style={{ background: accessible ? '#0f1729' : '#f7f7f7', color: accessible ? '#c8a96e' : '#718096', border: accessible ? 'none' : '1px solid #e2d9c5', fontWeight: 600, fontSize: '0.85rem', padding: '10px' }}>
                    {accessible ? '➔ Use Template' : `🔒 Requires ${tpl.requiredPlan} Plan`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
