import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/shared/Navbar';

const LAWYERS = [
  { _id: 'l1', firstName: 'Sarah', lastName: 'Mitchell', barState: 'CA', specializations: ['business-law','contract-law'], rating: 4.9, reviewCount: 128, hourlyRate: 250, consultationFee: 75, biography: 'Harvard Law graduate with 12 years helping startups and SMBs with business formation, contracts, and corporate governance.', badges: ['verified','top-rated','quick-responder'], responseTime: 'Within 2 hours', isAvailable: true, completedCases: 340, freeConsultation: false },
  { _id: 'l2', firstName: 'Marcus', lastName: 'Johnson', barState: 'NY', specializations: ['real-estate','contract-law'], rating: 4.8, reviewCount: 94, hourlyRate: 300, consultationFee: 100, biography: 'Real estate attorney with 15 years experience in residential and commercial transactions across NY and NJ.', badges: ['verified','expert'], responseTime: 'Within 4 hours', isAvailable: true, completedCases: 520 },
  { _id: 'l3', firstName: 'Priya', lastName: 'Sharma', barState: 'TX', specializations: ['estate-planning','family-law'], rating: 4.9, reviewCount: 211, hourlyRate: 200, consultationFee: 50, biography: 'Specializing in wills, trusts, and probate matters. Free 30-minute consultation for estate planning.', badges: ['verified','top-rated'], responseTime: 'Within 1 hour', isAvailable: true, completedCases: 680, freeConsultation: true },
  { _id: 'l4', firstName: 'James', lastName: 'Chen', barState: 'WA', specializations: ['intellectual-property','business-law'], rating: 4.7, reviewCount: 67, hourlyRate: 350, consultationFee: 125, biography: 'Patent and trademark attorney helping tech companies protect their innovations.', badges: ['verified','expert'], responseTime: 'Within 6 hours', isAvailable: false, completedCases: 180 },
  { _id: 'l5', firstName: 'Elena', lastName: 'Rodriguez', barState: 'FL', specializations: ['immigration','employment-law'], rating: 4.8, reviewCount: 156, hourlyRate: 180, consultationFee: 60, biography: 'Immigration and employment law specialist. Fluent in Spanish.', badges: ['verified'], responseTime: 'Within 3 hours', isAvailable: true, completedCases: 420 },
  { _id: 'l6', firstName: 'David', lastName: 'Kim', barState: 'IL', specializations: ['tax-law','business-law'], rating: 4.6, reviewCount: 43, hourlyRate: 275, consultationFee: 90, biography: 'CPA and tax attorney helping businesses and individuals with tax planning and disputes.', badges: ['verified'], responseTime: 'Within 24 hours', isAvailable: true, completedCases: 160 },
];

const SPECIALIZATIONS = ['business-law','real-estate','estate-planning','family-law','employment-law','immigration','intellectual-property','tax-law','criminal-defense','personal-injury'];

export default function LawyerSearch() {
  const [search, setSearch] = useState('');
  const [spec, setSpec] = useState('');
  const [state, setState] = useState('');
  const [maxRate, setMaxRate] = useState('');
  const [sort, setSort] = useState('rating');

  const filtered = LAWYERS
    .filter(l => !search || `${l.firstName} ${l.lastName}`.toLowerCase().includes(search.toLowerCase()))
    .filter(l => !spec || l.specializations.includes(spec))
    .filter(l => !state || l.barState === state)
    .filter(l => !maxRate || l.hourlyRate <= parseInt(maxRate))
    .sort((a, b) => sort === 'price_asc' ? a.hourlyRate - b.hourlyRate : sort === 'price_desc' ? b.hourlyRate - a.hourlyRate : b.rating - a.rating);

  return (
    <div style={{ minHeight: '100vh', background: '#faf8f3' }}>
      <Navbar />
      <div style={{ paddingTop: 80 }}>
        {/* Hero search bar */}
        <div style={{ background: 'linear-gradient(135deg, #0f1729 0%, #1a2744 100%)', padding: '60px 24px' }}>
          <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'center' }}>
            <h1 style={{ color: 'white', fontSize: 'clamp(1.75rem,4vw,2.5rem)', marginBottom: 12 }}>Find Your Perfect Attorney</h1>
            <p style={{ color: 'rgba(255,255,255,0.65)', marginBottom: 32, fontSize: '1rem' }}>Browse 1,200+ verified attorneys. Filter by practice area, state, and budget.</p>
            <div style={{ display: 'flex', gap: 12, background: 'white', borderRadius: 14, padding: 12 }}>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or keyword…" style={{ flex: 1, border: 'none', outline: 'none', fontFamily: 'DM Sans, sans-serif', fontSize: '0.95rem', padding: '8px 12px', color: '#0f1729' }} />
              <select value={spec} onChange={e => setSpec(e.target.value)} style={{ border: '1px solid #e2d9c5', borderRadius: 8, padding: '8px 12px', fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem', color: '#0f1729', outline: 'none' }}>
                <option value="">All Practice Areas</option>
                {SPECIALIZATIONS.map(s => <option key={s} value={s}>{s.replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase())}</option>)}
              </select>
              <select value={state} onChange={e => setState(e.target.value)} style={{ border: '1px solid #e2d9c5', borderRadius: 8, padding: '8px 12px', fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem', color: '#0f1729', outline: 'none', width: 90 }}>
                <option value="">All States</option>
                {['CA','NY','TX','FL','IL','WA','GA','CO','AZ','PA','NJ','OH'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <button className="btn btn-primary" style={{ padding: '8px 24px', borderRadius: 8 }}>Search</button>
            </div>
          </div>
        </div>

        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px' }}>
          {/* Sort bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
            <div style={{ fontSize: '0.875rem', color: '#718096' }}><strong style={{ color: '#0f1729' }}>{filtered.length}</strong> attorneys found</div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <span style={{ fontSize: '0.85rem', color: '#718096' }}>Max rate:</span>
              <select value={maxRate} onChange={e => setMaxRate(e.target.value)} className="form-control" style={{ width: 150 }}>
                <option value="">Any rate</option>
                <option value="150">Under $150/hr</option>
                <option value="250">Under $250/hr</option>
                <option value="400">Under $400/hr</option>
              </select>
              <select value={sort} onChange={e => setSort(e.target.value)} className="form-control" style={{ width: 160 }}>
                <option value="rating">Top Rated</option>
                <option value="price_asc">Price: Low → High</option>
                <option value="price_desc">Price: High → Low</option>
              </select>
            </div>
          </div>

          {/* Lawyer cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {filtered.map(l => (
              <div key={l._id} style={{ background: 'white', border: '1px solid #e2d9c5', borderRadius: 16, padding: 28, display: 'flex', gap: 24, alignItems: 'flex-start', transition: '0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 8px 32px rgba(15,23,41,0.1)'; e.currentTarget.style.borderColor = '#c8a96e'; }}
                onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = '#e2d9c5'; }}>
                {/* Avatar */}
                <div style={{ flexShrink: 0 }}>
                  <div style={{ width: 72, height: 72, borderRadius: 16, background: 'linear-gradient(135deg, #0f1729, #1a2744)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Playfair Display, serif', fontSize: '1.5rem', fontWeight: 700, color: '#c8a96e' }}>
                    {l.firstName[0]}{l.lastName[0]}
                  </div>
                  <div style={{ textAlign: 'center', marginTop: 8, fontSize: '0.7rem', color: l.isAvailable ? '#276749' : '#718096', fontWeight: 600 }}>
                    {l.isAvailable ? '● Available' : '○ Busy'}
                  </div>
                </div>
                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{l.firstName} {l.lastName}</h3>
                      <div style={{ fontSize: '0.8rem', color: '#718096', marginTop: 4 }}>{l.barState} Bar · {l.completedCases}+ cases completed</div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                        {l.badges.map(b => <span key={b} style={{ padding: '2px 10px', borderRadius: 100, background: 'rgba(200,169,110,0.15)', color: '#a8883e', fontSize: '0.7rem', fontWeight: 700, textTransform: 'capitalize' }}>{b.replace('-',' ')}</span>)}
                        {l.freeConsultation && <span style={{ padding: '2px 10px', borderRadius: 100, background: '#f0fff4', color: '#276749', fontSize: '0.7rem', fontWeight: 700 }}>Free Consultation</span>}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.5rem', fontWeight: 800, color: '#0f1729' }}>${l.hourlyRate}<span style={{ fontSize: '0.9rem', fontWeight: 400, color: '#718096', fontFamily: 'DM Sans, sans-serif' }}>/hr</span></div>
                      <div style={{ fontSize: '0.8rem', color: '#718096' }}>Consult from ${l.consultationFee}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '12px 0' }}>
                    {l.specializations.map(s => <span key={s} style={{ padding: '4px 12px', borderRadius: 100, background: '#f7f7f7', border: '1px solid #e2d9c5', fontSize: '0.75rem', color: '#4a5568', fontWeight: 500 }}>{s.replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase())}</span>)}
                  </div>
                  <p style={{ fontSize: '0.875rem', color: '#4a5568', lineHeight: 1.6, margin: '0 0 16px' }}>{l.biography}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                    <div style={{ display: 'flex', gap: 20, fontSize: '0.8rem', color: '#718096' }}>
                      <span>⭐ {l.rating} ({l.reviewCount} reviews)</span>
                      <span>⚡ {l.responseTime}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <Link to={`/lawyers/${l._id}`} className="btn btn-ghost btn-sm">View Profile</Link>
                      <Link to={`/dashboard/lawyers/${l._id}/book`} className="btn btn-primary btn-sm" style={{ opacity: l.isAvailable ? 1 : 0.5, pointerEvents: l.isAvailable ? 'auto' : 'none' }}>Book Consultation</Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {filtered.length === 0 && (
            <div style={{ textAlign: 'center', padding: '60px 24px' }}>
              <div style={{ fontSize: '3rem', marginBottom: 16 }}>🔍</div>
              <h3>No attorneys found</h3>
              <p style={{ color: '#718096' }}>Try adjusting your search filters.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
