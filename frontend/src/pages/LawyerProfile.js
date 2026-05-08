import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/shared/Navbar';

const LAWYERS = {
  l1: { _id: 'l1', firstName: 'Sarah', lastName: 'Mitchell', barState: 'CA', barNumber: 'CA123456', specializations: ['business-law','contract-law','corporate-law'], rating: 4.9, reviewCount: 128, hourlyRate: 250, consultationFee: 75, biography: 'Sarah Mitchell is a Harvard Law graduate with over 12 years of experience helping startups, small businesses, and entrepreneurs with business formation, complex contracts, and corporate governance matters. She has represented clients ranging from seed-stage startups to publicly traded companies.', badges: ['verified','top-rated','quick-responder'], responseTime: 'Within 2 hours', isAvailable: true, completedCases: 340, languages: ['English'], education: [{ institution: 'Harvard Law School', degree: 'J.D.', year: 2012 }, { institution: 'UC Berkeley', degree: 'B.A. Economics', year: 2009 }], reviews: [{ name: 'Alex P.', rating: 5, text: 'Sarah helped me form my LLC and draft all my vendor contracts. Highly responsive and professional.' }, { name: 'Maria C.', rating: 5, text: 'Excellent attorney. She explained everything clearly and made the process stress-free.' }, { name: 'John K.', rating: 4, text: 'Great experience. Very knowledgeable about business law.' }] },
  l2: { _id: 'l2', firstName: 'Marcus', lastName: 'Johnson', barState: 'NY', barNumber: 'NY789012', specializations: ['real-estate','contract-law'], rating: 4.8, reviewCount: 94, hourlyRate: 300, consultationFee: 100, biography: 'Marcus Johnson is a real estate attorney with 15 years of experience in residential and commercial transactions across New York and New Jersey. He has closed over 500 real estate transactions and specializes in complex commercial deals.', badges: ['verified','expert'], responseTime: 'Within 4 hours', isAvailable: true, completedCases: 520, languages: ['English','French'], education: [{ institution: 'NYU School of Law', degree: 'J.D.', year: 2009 }], reviews: [{ name: 'Susan T.', rating: 5, text: 'Marcus guided us through a complex commercial purchase. Worth every penny.' }] },
};

export default function LawyerProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const lawyer = LAWYERS[id] || LAWYERS.l1;
  const [selectedDate, setSelectedDate] = useState('');
  const initials = `${lawyer.firstName[0]}${lawyer.lastName[0]}`;

  const avgRating = lawyer.rating;
  const stars = Array.from({ length: 5 }, (_, i) => i < Math.floor(avgRating) ? '★' : i < avgRating ? '½' : '☆');

  return (
    <div style={{ minHeight: '100vh', background: '#faf8f3' }}>
      <Navbar />
      <div style={{ paddingTop: 100, maxWidth: 1100, margin: '0 auto', padding: '100px 24px 60px' }}>
        <Link to="/lawyers" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#718096', fontSize: '0.875rem', textDecoration: 'none', marginBottom: 24 }}>← Back to search</Link>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 28, alignItems: 'start' }}>
          {/* Main profile */}
          <div>
            {/* Header card */}
            <div style={{ background: 'white', border: '1px solid #e2d9c5', borderRadius: 20, padding: 32, marginBottom: 20 }}>
              <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
                <div style={{ width: 96, height: 96, borderRadius: 20, background: 'linear-gradient(135deg, #0f1729, #1a2744)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Playfair Display,serif', fontSize: '2rem', fontWeight: 700, color: '#c8a96e', flexShrink: 0 }}>{initials}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                    <h1 style={{ fontSize: '1.5rem', margin: 0 }}>{lawyer.firstName} {lawyer.lastName}</h1>
                    {lawyer.isAvailable && <span style={{ background: '#f0fff4', color: '#276749', fontSize: '0.7rem', fontWeight: 700, padding: '3px 10px', borderRadius: 100 }}>● Available</span>}
                  </div>
                  <div style={{ color: '#718096', fontSize: '0.875rem', marginTop: 6 }}>{lawyer.barState} Bar · License #{lawyer.barNumber}</div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                    {lawyer.badges.map(b => <span key={b} style={{ padding: '3px 12px', borderRadius: 100, background: 'rgba(200,169,110,0.15)', color: '#a8883e', fontSize: '0.7rem', fontWeight: 700, textTransform: 'capitalize' }}>{b.replace('-',' ')}</span>)}
                  </div>
                  <div style={{ display: 'flex', gap: 24, marginTop: 16, flexWrap: 'wrap' }}>
                    {[['⭐', `${avgRating} (${lawyer.reviewCount} reviews)`], ['⚡', lawyer.responseTime], ['📁', `${lawyer.completedCases}+ cases`], ['🌐', lawyer.languages.join(', ')]].map(([icon, text]) => (
                      <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: '#4a5568' }}>{icon} {text}</div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Practice areas */}
            <div style={{ background: 'white', border: '1px solid #e2d9c5', borderRadius: 16, padding: 24, marginBottom: 20 }}>
              <h3 style={{ marginBottom: 14, fontSize: '1rem' }}>Practice Areas</h3>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {lawyer.specializations.map(s => <span key={s} style={{ padding: '6px 16px', borderRadius: 100, background: '#f0ece0', border: '1px solid #e2d9c5', fontSize: '0.8rem', fontWeight: 600, color: '#0f1729' }}>{s.replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase())}</span>)}
              </div>
            </div>

            {/* Bio */}
            <div style={{ background: 'white', border: '1px solid #e2d9c5', borderRadius: 16, padding: 24, marginBottom: 20 }}>
              <h3 style={{ marginBottom: 14, fontSize: '1rem' }}>About</h3>
              <p style={{ fontSize: '0.9rem', color: '#4a5568', lineHeight: 1.75 }}>{lawyer.biography}</p>
            </div>

            {/* Education */}
            <div style={{ background: 'white', border: '1px solid #e2d9c5', borderRadius: 16, padding: 24, marginBottom: 20 }}>
              <h3 style={{ marginBottom: 14, fontSize: '1rem' }}>Education</h3>
              {lawyer.education.map((edu, i) => (
                <div key={i} style={{ display: 'flex', gap: 16, paddingBottom: 14, marginBottom: 14, borderBottom: i < lawyer.education.length - 1 ? '1px solid #f0ece0' : 'none' }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: '#f0ece0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0 }}>🎓</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f1729' }}>{edu.degree}</div>
                    <div style={{ fontSize: '0.8rem', color: '#718096' }}>{edu.institution} · {edu.year}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Reviews */}
            <div style={{ background: 'white', border: '1px solid #e2d9c5', borderRadius: 16, padding: 24 }}>
              <h3 style={{ marginBottom: 20, fontSize: '1rem' }}>Client Reviews</h3>
              <div style={{ display: 'flex', gap: 24, alignItems: 'center', marginBottom: 24, paddingBottom: 20, borderBottom: '1px solid #f0ece0' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: 'Playfair Display,serif', fontSize: '3rem', fontWeight: 800, color: '#0f1729' }}>{avgRating}</div>
                  <div style={{ color: '#c8a96e', fontSize: '1.25rem' }}>{stars.join('')}</div>
                  <div style={{ fontSize: '0.75rem', color: '#718096' }}>{lawyer.reviewCount} reviews</div>
                </div>
                <div style={{ flex: 1 }}>
                  {[5,4,3,2,1].map(star => (
                    <div key={star} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontSize: '0.75rem', width: 8 }}>{star}</span>
                      <div style={{ flex: 1, background: '#f0ece0', borderRadius: 100, height: 8, overflow: 'hidden' }}>
                        <div style={{ background: '#c8a96e', height: '100%', width: star === 5 ? '75%' : star === 4 ? '20%' : '5%', borderRadius: 100 }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {lawyer.reviews.map((r, i) => (
                <div key={i} style={{ paddingBottom: 16, marginBottom: 16, borderBottom: i < lawyer.reviews.length - 1 ? '1px solid #f0ece0' : 'none' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>{r.name}</div>
                    <div style={{ color: '#c8a96e', fontSize: '0.9rem' }}>{'★'.repeat(r.rating)}</div>
                  </div>
                  <p style={{ fontSize: '0.875rem', color: '#4a5568', margin: 0, lineHeight: 1.6 }}>{r.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Booking sidebar */}
          <div style={{ position: 'sticky', top: 100 }}>
            <div style={{ background: 'white', border: '1px solid #e2d9c5', borderRadius: 20, padding: 24, marginBottom: 16 }}>
              <div style={{ textAlign: 'center', marginBottom: 20 }}>
                <div style={{ fontFamily: 'Playfair Display,serif', fontSize: '2rem', fontWeight: 800, color: '#0f1729' }}>${lawyer.hourlyRate}<span style={{ fontSize: '1rem', fontWeight: 400, color: '#718096', fontFamily: 'DM Sans,sans-serif' }}>/hr</span></div>
                <div style={{ fontSize: '0.85rem', color: '#718096' }}>Consultation from ${lawyer.consultationFee}</div>
              </div>
              <Link to={`/dashboard/lawyers/${lawyer._id}/book`} className="btn btn-primary btn-full btn-lg" style={{ marginBottom: 12, textAlign: 'center', opacity: lawyer.isAvailable ? 1 : 0.5, pointerEvents: lawyer.isAvailable ? 'auto' : 'none' }}>
                📅 Book a Consultation
              </Link>
              <Link to="/dashboard/messages" className="btn btn-full btn-lg" style={{ background: '#f0ece0', color: '#0f1729', fontWeight: 600, textAlign: 'center' }}>
                💬 Send a Message
              </Link>
              <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[['Response time', lawyer.responseTime], ['Cases completed', `${lawyer.completedCases}+`], ['Languages', lawyer.languages.join(', ')], ['Bar admission', lawyer.barState]].map(([k,v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', padding: '6px 0', borderBottom: '1px solid #f7f3ee' }}>
                    <span style={{ color: '#718096' }}>{k}</span><span style={{ fontWeight: 600, color: '#0f1729' }}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ background: '#faf8f3', border: '1px solid #e2d9c5', borderRadius: 12, padding: 16, fontSize: '0.75rem', color: '#718096', lineHeight: 1.7 }}>
              ⚖️ Lexova verifies all attorneys' bar membership and license status before listing them on our marketplace.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
