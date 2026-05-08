import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/shared/DashboardLayout';
import { lawyersAPI } from '../../utils/api';

const SPECIALIZATIONS = ['family-law','business-law','estate-planning','real-estate','employment-law','immigration','criminal-defense','intellectual-property','tax-law','bankruptcy','personal-injury','contract-law'];
const US_STATES = ['AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY'];

const MOCK_LAWYERS = [
  { _id: 'l1', user: { firstName: 'Sarah', lastName: 'Mitchell', avatar: null }, specializations: ['business-law','contract-law'], barState: 'CA', hourlyRate: 250, consultationFee: 75, rating: 4.9, reviewCount: 128, biography: 'Harvard Law graduate with 12 years helping startups and SMBs with business formation, contracts, and corporate governance.', responseTime: 'Within 2 hours', badges: ['verified','top-rated','quick-responder'], isAvailable: true, completedCases: 340 },
  { _id: 'l2', user: { firstName: 'Marcus', lastName: 'Johnson', avatar: null }, specializations: ['real-estate','contract-law'], barState: 'NY', hourlyRate: 300, consultationFee: 100, rating: 4.8, reviewCount: 94, biography: 'Real estate attorney with 15 years experience in residential and commercial transactions across New York and New Jersey.', responseTime: 'Within 4 hours', badges: ['verified','expert'], isAvailable: true, completedCases: 520 },
  { _id: 'l3', user: { firstName: 'Priya', lastName: 'Sharma', avatar: null }, specializations: ['estate-planning','family-law'], barState: 'TX', hourlyRate: 200, consultationFee: 50, rating: 4.9, reviewCount: 211, biography: 'Specializing in wills, trusts, and probate matters. Free 30-minute consultation for estate planning.', responseTime: 'Within 1 hour', badges: ['verified','top-rated'], isAvailable: true, completedCases: 680, freeConsultation: true },
  { _id: 'l4', user: { firstName: 'James', lastName: 'Chen', avatar: null }, specializations: ['intellectual-property','business-law'], barState: 'WA', hourlyRate: 350, consultationFee: 125, rating: 4.7, reviewCount: 67, biography: 'Patent and trademark attorney helping tech companies and inventors protect their innovations.', responseTime: 'Within 6 hours', badges: ['verified','expert'], isAvailable: false, completedCases: 180 },
  { _id: 'l5', user: { firstName: 'Elena', lastName: 'Rodriguez', avatar: null }, specializations: ['immigration','employment-law'], barState: 'FL', hourlyRate: 180, consultationFee: 60, rating: 4.8, reviewCount: 156, biography: 'Immigration and employment law specialist. Fluent in Spanish. Helping individuals and businesses navigate complex immigration cases.', responseTime: 'Within 3 hours', badges: ['verified'], isAvailable: true, completedCases: 420, languages: ['English','Spanish'] },
  { _id: 'l6', user: { firstName: 'David', lastName: 'Kim', avatar: null }, specializations: ['tax-law','business-law'], barState: 'IL', hourlyRate: 275, consultationFee: 90, rating: 4.6, reviewCount: 43, biography: 'CPA and tax attorney helping businesses and individuals with tax planning, disputes, and compliance.', responseTime: 'Within 24 hours', badges: ['verified'], isAvailable: true, completedCases: 160 },
];

const LawyerCard = ({ lawyer }) => {
  const initials = `${lawyer.user.firstName[0]}${lawyer.user.lastName[0]}`;
  return (
    <div className="lawyer-card">
      <div className="lawyer-card-header">
        <div className="avatar avatar-lg" style={{ flexShrink: 0 }}>{initials}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
            <h3 style={{ fontSize: '1rem', margin: 0 }}>{lawyer.user.firstName} {lawyer.user.lastName}</h3>
            {lawyer.isAvailable && <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#48bb78', flexShrink: 0, marginTop: 4 }} title="Available" />}
          </div>
          <div style={{ fontSize: '0.8rem', color: '#718096', marginTop: 4 }}>{lawyer.barState} Bar · {lawyer.completedCases}+ cases</div>
          <div className="lawyer-rating" style={{ marginTop: 6 }}>
            ★ {lawyer.rating} <span style={{ color: '#718096', fontWeight: 400 }}>({lawyer.reviewCount})</span>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
            {lawyer.badges?.map(b => <span key={b} className="badge badge-gold" style={{ fontSize: '0.65rem', textTransform: 'capitalize' }}>{b.replace('-',' ')}</span>)}
          </div>
        </div>
      </div>
      <div className="lawyer-card-body">
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
          {lawyer.specializations.slice(0, 3).map(s => (
            <span key={s} className="badge badge-muted" style={{ fontSize: '0.7rem', textTransform: 'capitalize' }}>{s.replace(/-/g, ' ')}</span>
          ))}
          {lawyer.specializations.length > 3 && <span className="badge badge-muted" style={{ fontSize: '0.7rem' }}>+{lawyer.specializations.length - 3}</span>}
        </div>
        <p style={{ fontSize: '0.82rem', color: '#4a5568', lineHeight: 1.55, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{lawyer.biography}</p>
        <div style={{ display: 'flex', gap: 16, marginTop: 12, fontSize: '0.8rem', color: '#718096' }}>
          <span>⚡ {lawyer.responseTime}</span>
          {lawyer.freeConsultation && <span style={{ color: '#276749', fontWeight: 600 }}>✅ Free consult</span>}
        </div>
      </div>
      <div className="lawyer-card-footer">
        <div>
          <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f1729', fontFamily: 'Playfair Display, serif' }}>${lawyer.hourlyRate}<span style={{ fontSize: '0.75rem', fontWeight: 400, color: '#718096' }}>/hr</span></div>
          {lawyer.consultationFee > 0 && <div style={{ fontSize: '0.75rem', color: '#718096' }}>Consult: ${lawyer.consultationFee}</div>}
        </div>
        <Link to={`/dashboard/lawyers/${lawyer._id}/book`} className="btn btn-primary btn-sm" style={{ opacity: lawyer.isAvailable ? 1 : 0.5, pointerEvents: lawyer.isAvailable ? 'auto' : 'none' }}>
          {lawyer.isAvailable ? 'Book Now' : 'Unavailable'}
        </Link>
      </div>
    </div>
  );
};

export default function LawyerMarketplace() {
  const [lawyers, setLawyers] = useState(MOCK_LAWYERS);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ specialization: '', state: '', maxRate: '', available: false, sort: 'rating' });
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    lawyersAPI.list({ ...filters, q: search }).then(({ data }) => {
      if (data.data.lawyers?.length > 0) setLawyers(data.data.lawyers);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [filters, search]);

  const filtered = MOCK_LAWYERS.filter(l => {
    if (search && !`${l.user.firstName} ${l.user.lastName}`.toLowerCase().includes(search.toLowerCase()) && !l.specializations.join(' ').includes(search.toLowerCase())) return false;
    if (filters.specialization && !l.specializations.includes(filters.specialization)) return false;
    if (filters.state && l.barState !== filters.state) return false;
    if (filters.maxRate && l.hourlyRate > parseInt(filters.maxRate)) return false;
    if (filters.available && !l.isAvailable) return false;
    return true;
  }).sort((a, b) => filters.sort === 'price_asc' ? a.hourlyRate - b.hourlyRate : filters.sort === 'price_desc' ? b.hourlyRate - a.hourlyRate : b.rating - a.rating);

  return (
    <DashboardLayout title="Find a Lawyer">
      {/* Search */}
      <div style={{ background: 'linear-gradient(135deg, #0f1729, #1a2744)', borderRadius: 16, padding: 28, marginBottom: 28 }}>
        <h2 style={{ color: 'white', marginBottom: 8, fontSize: '1.25rem' }}>Connect with verified attorneys</h2>
        <p style={{ color: 'rgba(255,255,255,0.6)', marginBottom: 20, fontSize: '0.875rem' }}>Browse 1,200+ licensed lawyers ready to help with your legal needs.</p>
        <div style={{ display: 'flex', gap: 10 }}>
          <div className="search-bar" style={{ flex: 1 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#718096' }}><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg>
            <input className="form-control" placeholder="Search by name or specialization…" value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 42, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: 'white' }} />
          </div>
          <select className="form-control" style={{ width: 180, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: 'white' }}
            value={filters.specialization} onChange={e => setFilters(f => ({ ...f, specialization: e.target.value }))}>
            <option value="">All Specializations</option>
            {SPECIALIZATIONS.map(s => <option key={s} value={s} style={{ color: '#0f1729' }}>{s.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>)}
          </select>
          <select className="form-control" style={{ width: 100, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: 'white' }}
            value={filters.state} onChange={e => setFilters(f => ({ ...f, state: e.target.value }))}>
            <option value="">All States</option>
            {US_STATES.map(s => <option key={s} value={s} style={{ color: '#0f1729' }}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Filters bar */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, alignItems: 'center', flexWrap: 'wrap' }}>
        <select className="form-control" style={{ width: 160 }} value={filters.sort} onChange={e => setFilters(f => ({ ...f, sort: e.target.value }))}>
          <option value="rating">Top Rated</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
        <select className="form-control" style={{ width: 160 }} value={filters.maxRate} onChange={e => setFilters(f => ({ ...f, maxRate: e.target.value }))}>
          <option value="">Any Rate</option>
          <option value="150">Under $150/hr</option>
          <option value="250">Under $250/hr</option>
          <option value="400">Under $400/hr</option>
        </select>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>
          <input type="checkbox" checked={filters.available} onChange={e => setFilters(f => { return { ...f, available: e.target.checked } }) } style={{ accentColor: '#c8a96e' }} />
          Available Now
        </label>
        <span style={{ marginLeft: 'auto', fontSize: '0.875rem', color: '#718096' }}>{filtered.length} lawyers found</span>
      </div>

      {/* Grid */}
      <div className="lawyers-grid">
        {filtered.map(l => <LawyerCard key={l._id} lawyer={l} />)}
      </div>

      {filtered.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon" style={{ fontSize: '2rem' }}>⚖️</div>
          <h3>No lawyers found</h3>
          <p>Try adjusting your filters to see more results.</p>
        </div>
      )}
    </DashboardLayout>
  );
}
