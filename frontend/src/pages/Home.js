import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/shared/Navbar';

const features = [
  { icon: '📄', title: 'Legal Document Generator', desc: 'Create 500+ legal documents with smart conditional logic. Contracts, wills, LLCs, leases, and more — filled in minutes.' },
  { icon: '✍️', title: 'E-Signature System', desc: 'Send, sign, and manage legally binding e-signatures with full audit trails and tamper-evident documentation.' },
  { icon: '⚖️', title: 'Lawyer Marketplace', desc: 'Connect with verified attorneys for consultations, document review, and ongoing legal support.' },
  { icon: '🤖', title: 'AI Legal Assistant', desc: 'Get instant answers to legal questions, document analysis, and intelligent guidance powered by GPT-4.' },
  { icon: '🏢', title: 'Business Registration', desc: 'Form your LLC, corporation, or other entity with guided workflows and automatic compliance tracking.' },
  { icon: '🔒', title: 'Secure Document Vault', desc: 'Bank-level AES-256 encryption for all your legal documents with granular access controls and sharing.' },
];

const testimonials = [
  { name: 'Sarah Chen', role: 'Small Business Owner', text: 'Lexova saved me thousands in legal fees. I formed my LLC and set up all my contracts in one afternoon.', rating: 5 },
  { name: 'Marcus Johnson', role: 'Real Estate Investor', text: 'The e-signature feature is seamless. My clients can sign lease agreements from anywhere, instantly.', rating: 5 },
  { name: 'Priya Patel', role: 'Freelance Consultant', text: 'The AI assistant actually understands my questions and gives real, useful answers. Not just generic advice.', rating: 5 },
];

const categories = [
  { label: 'Business', icon: '🏢', count: '120+ docs' },
  { label: 'Family Law', icon: '👨‍👩‍👧', count: '45+ docs' },
  { label: 'Real Estate', icon: '🏠', count: '60+ docs' },
  { label: 'Employment', icon: '💼', count: '55+ docs' },
  { label: 'Estate Planning', icon: '📜', count: '30+ docs' },
  { label: 'IP & Tech', icon: '💡', count: '40+ docs' },
];

const Footer = () => (
  <footer style={{ background: '#0f1729', color: 'rgba(255,255,255,0.6)', padding: '64px 0 32px' }}>
    <div className="container">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 40, marginBottom: 48 }}>
        <div>
          <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.75rem', fontWeight: 800, color: '#c8a96e', marginBottom: 12 }}>LEXOVA</div>
          <p style={{ fontSize: '0.85rem', lineHeight: 1.7, color: 'rgba(255,255,255,0.5)' }}>Professional legal services made accessible and affordable for everyone.</p>
        </div>
        {[
          { title: 'Product', links: ['Documents', 'Templates', 'E-Signatures', 'AI Assistant', 'Pricing'] },
          { title: 'Legal Services', links: ['Business Formation', 'Estate Planning', 'Real Estate', 'Employment', 'Find a Lawyer'] },
          { title: 'Company', links: ['About', 'Blog', 'Careers', 'Press', 'Contact'] },
        ].map(col => (
          <div key={col.title}>
            <h4 style={{ color: 'white', fontSize: '0.85rem', fontWeight: 700, marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{col.title}</h4>
            {col.links.map(l => <div key={l} style={{ marginBottom: 8, fontSize: '0.85rem', cursor: 'pointer', transition: '0.2s' }}>{l}</div>)}
          </div>
        ))}
      </div>
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <p style={{ fontSize: '0.8rem' }}>© 2025 Lexova Legal Platform. All rights reserved.</p>
        <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.35)' }}>Not a law firm. Legal information, not legal advice.</p>
      </div>
    </div>
  </footer>
);

export default function Home() {
  const [aiQuery, setAiQuery] = useState('');
  const navigate = useNavigate();

  return (
    <div>
      <Navbar />
      {/* Hero */}
      <section className="hero" style={{ paddingTop: 160 }}>
        <div className="container">
          <div className="hero-content" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'center' }}>
            <div>
              <div className="hero-eyebrow">⚡ Trusted by 50,000+ individuals & businesses</div>
              <h1>Legal Services, <span>Simplified</span> for Everyone</h1>
              <p>Create legal documents in minutes, get attorney consultations, e-sign contracts, and manage your legal life — all in one powerful platform.</p>
              <div className="hero-actions">
                <Link to="/register" className="btn btn-primary btn-xl">Start Free Today</Link>
                <Link to="/pricing" className="btn btn-secondary btn-xl">View Plans</Link>
              </div>
              <div className="hero-stats">
                {[['500+', 'Legal Templates'], ['50K+', 'Happy Clients'], ['1,200+', 'Verified Lawyers'], ['$8M+', 'Legal Fees Saved']].map(([v, l]) => (
                  <div key={l}>
                    <div className="hero-stat-value">{v}</div>
                    <div className="hero-stat-label">{l}</div>
                  </div>
                ))}
              </div>
            </div>
            {/* Hero Card */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 20, padding: 28 }}>
                <h3 style={{ color: 'white', fontSize: '1rem', marginBottom: 16 }}>🤖 Ask Lexova AI anything</h3>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input value={aiQuery} onChange={e => setAiQuery(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && navigate('/dashboard/ai')}
                    placeholder="How do I form an LLC in California?" style={{ flex: 1, padding: '10px 14px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.1)', color: 'white', fontSize: '0.875rem', outline: 'none' }} />
                  <button onClick={() => navigate('/dashboard/ai')} className="btn btn-primary btn-sm">Ask</button>
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                  {['Form an LLC', 'Write a will', 'Lease agreement'].map(s => (
                    <button key={s} onClick={() => navigate('/dashboard/ai')} style={{ padding: '4px 12px', borderRadius: 100, background: 'rgba(200,169,110,0.2)', border: '1px solid rgba(200,169,110,0.3)', color: '#c8a96e', fontSize: '0.75rem', cursor: 'pointer' }}>{s}</button>
                  ))}
                </div>
              </div>
              {[
                { icon: '📄', title: 'LLC Operating Agreement', subtitle: 'Signed · 2 parties', color: '#f0fff4', textColor: '#276749' },
                { icon: '🏠', title: 'Residential Lease', subtitle: 'Pending signature', color: '#fffbeb', textColor: '#d97706' },
                { icon: '💼', title: 'NDA Agreement', subtitle: 'Completed', color: '#ebf8ff', textColor: '#2b6cb0' },
              ].map(doc => (
                <div key={doc.title} style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }} onClick={() => navigate('/register')}>
                  <div style={{ width: 40, height: 40, borderRadius: 8, background: doc.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', flexShrink: 0 }}>{doc.icon}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ color: 'white', fontSize: '0.875rem', fontWeight: 600 }}>{doc.title}</div>
                    <div style={{ color: doc.textColor, fontSize: '0.75rem', background: doc.color, display: 'inline-block', padding: '2px 8px', borderRadius: 100, marginTop: 4 }}>{doc.subtitle}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section section-alt" style={{ padding: '48px 0' }}>
        <div className="container">
          <div style={{ display: 'flex', gap: 16, overflowX: 'auto', paddingBottom: 8 }}>
            {categories.map(cat => (
              <Link key={cat.label} to="/register" style={{ textDecoration: 'none', flexShrink: 0 }}>
                <div style={{ background: 'white', border: '1.5px solid #e2d9c5', borderRadius: 12, padding: '16px 24px', textAlign: 'center', minWidth: 140, cursor: 'pointer', transition: '0.2s' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = '#c8a96e'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(200,169,110,0.15)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2d9c5'; e.currentTarget.style.boxShadow = 'none'; }}>
                  <div style={{ fontSize: '1.75rem', marginBottom: 8 }}>{cat.icon}</div>
                  <div style={{ fontWeight: 700, color: '#0f1729', fontSize: '0.875rem' }}>{cat.label}</div>
                  <div style={{ color: '#718096', fontSize: '0.75rem', marginTop: 4 }}>{cat.count}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Everything you need</span>
            <h2>One Platform for All Your Legal Needs</h2>
            <p>From document creation to attorney consultations, Lexova covers every step of your legal journey.</p>
          </div>
          <div className="features-grid">
            {features.map(f => (
              <div key={f.title} className="feature-card card-hover">
                <div className="feature-icon" style={{ fontSize: '1.5rem', background: 'linear-gradient(135deg, #0f1729, #1a2744)' }}>{f.icon}</div>
                <h3>{f.title}</h3>
                <p style={{ fontSize: '0.875rem' }}>{f.desc}</p>
                <Link to="/register" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#a8883e', fontSize: '0.85rem', fontWeight: 600, textDecoration: 'none', marginTop: 16 }}>
                  Get started →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section section-dark">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow" style={{ color: '#c8a96e' }}>Simple process</span>
            <h2>Get Legal Documents in 3 Steps</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 40 }}>
            {[
              { step: '01', title: 'Choose a Template', desc: 'Browse 500+ attorney-drafted legal document templates organized by category.' },
              { step: '02', title: 'Fill in the Details', desc: 'Answer simple questions. Our smart form logic adapts to your specific situation.' },
              { step: '03', title: 'Download & Sign', desc: 'Get your document instantly. Send for e-signatures and store securely in your vault.' },
            ].map(s => (
              <div key={s.step} style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '3rem', fontWeight: 800, color: '#c8a96e', opacity: 0.4, marginBottom: 16 }}>{s.step}</div>
                <h3 style={{ color: 'white', marginBottom: 12 }}>{s.title}</h3>
                <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem' }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Client Stories</span>
            <h2>Trusted by Thousands</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
            {testimonials.map(t => (
              <div key={t.name} className="card" style={{ padding: 28 }}>
                <div style={{ color: '#c8a96e', fontSize: '1.25rem', marginBottom: 16 }}>{'★'.repeat(t.rating)}</div>
                <p style={{ fontStyle: 'italic', marginBottom: 20 }}>"{t.text}"</p>
                <div style={{ fontWeight: 700, color: '#0f1729' }}>{t.name}</div>
                <div style={{ fontSize: '0.8rem', color: '#718096' }}>{t.role}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ background: 'linear-gradient(135deg, #c8a96e, #a8883e)', padding: '80px 0', textAlign: 'center' }}>
        <div className="container">
          <h2 style={{ color: '#0f1729', marginBottom: 16, fontSize: '2.5rem' }}>Start Your Legal Journey Today</h2>
          <p style={{ color: 'rgba(15,23,41,0.7)', marginBottom: 36, fontSize: '1.1rem' }}>Join 50,000+ people who trust Lexova for their legal needs. Free plan available.</p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
            <Link to="/register" className="btn btn-dark btn-xl">Create Free Account</Link>
            <Link to="/lawyers" className="btn btn-xl" style={{ background: 'rgba(15,23,41,0.15)', color: '#0f1729', border: '2px solid rgba(15,23,41,0.3)' }}>Find a Lawyer</Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
