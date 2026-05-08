import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/shared/Navbar';

const PLANS = [
  {
    name: 'Free', slug: 'free', monthly: 0, annual: 0, color: '#718096', icon: '🌱',
    description: 'Perfect for individuals with occasional legal needs.',
    features: [
      { text: '3 documents per month', ok: true },
      { text: '5 legal templates', ok: true },
      { text: '100 MB document storage', ok: true },
      { text: 'Basic AI assistant (10 queries/day)', ok: true },
      { text: '3 e-signatures per month', ok: true },
      { text: 'Email support', ok: true },
      { text: 'Lawyer consultations', ok: false },
      { text: 'Business registration', ok: false },
      { text: 'Team sharing', ok: false },
      { text: 'API access', ok: false },
    ],
  },
  {
    name: 'Basic', slug: 'basic', monthly: 19.99, annual: 199.99, color: '#2b6cb0', icon: '⚡',
    description: 'For freelancers and small business owners.',
    features: [
      { text: '25 documents per month', ok: true },
      { text: 'All 500+ templates', ok: true },
      { text: '5 GB document storage', ok: true },
      { text: 'AI assistant (100 queries/day)', ok: true },
      { text: '10 e-signatures per month', ok: true },
      { text: '1 lawyer consultation/month', ok: true },
      { text: 'Priority email support', ok: true },
      { text: 'Business registration', ok: false },
      { text: 'Team sharing', ok: false },
      { text: 'API access', ok: false },
    ],
  },
  {
    name: 'Pro', slug: 'pro', monthly: 49.99, annual: 499.99, popular: true, color: '#c8a96e', icon: '🚀',
    description: 'For growing businesses with regular legal needs.',
    features: [
      { text: 'Unlimited documents', ok: true },
      { text: 'All 500+ templates', ok: true },
      { text: '50 GB document storage', ok: true },
      { text: 'Unlimited AI assistant', ok: true },
      { text: 'Unlimited e-signatures', ok: true },
      { text: '5 lawyer consultations/month', ok: true },
      { text: 'Business registration', ok: true },
      { text: 'Team sharing (up to 5 users)', ok: true },
      { text: 'Priority phone & chat support', ok: true },
      { text: 'API access', ok: false },
    ],
  },
  {
    name: 'Enterprise', slug: 'enterprise', monthly: 149.99, annual: 1499.99, color: '#276749', icon: '🏛️',
    description: 'For law firms and large organizations.',
    features: [
      { text: 'Unlimited documents', ok: true },
      { text: 'Custom templates', ok: true },
      { text: '500 GB document storage', ok: true },
      { text: 'Unlimited AI assistant', ok: true },
      { text: 'Unlimited e-signatures', ok: true },
      { text: 'Unlimited lawyer consultations', ok: true },
      { text: 'Dedicated attorney support', ok: true },
      { text: 'Unlimited team members', ok: true },
      { text: '24/7 priority support + SLA', ok: true },
      { text: 'Full API access + webhooks', ok: true },
    ],
  },
];

const FAQ = [
  { q: 'Can I cancel anytime?', a: 'Yes. Cancel anytime from your account settings. You keep access until the end of your billing period.' },
  { q: 'Is there a free trial?', a: 'The Free plan is available indefinitely. Pro and Basic plans include a 7-day money-back guarantee.' },
  { q: 'Are the legal documents attorney-drafted?', a: 'Yes. All templates are drafted and reviewed by licensed attorneys and kept up to date with state laws.' },
  { q: 'Do e-signatures have legal standing?', a: 'Yes. Our e-signatures comply with the U.S. ESIGN Act and UETA, making them legally binding in all 50 states.' },
  { q: 'Can I upgrade or downgrade my plan?', a: 'Yes. Upgrade instantly and get prorated credit. Downgrade takes effect at the next billing cycle.' },
  { q: 'Is my data secure?', a: 'All documents are encrypted with AES-256. We use bank-level security and are SOC 2 compliant.' },
];

export default function Pricing() {
  const [annual, setAnnual] = useState(false);

  return (
    <div style={{ minHeight: '100vh', background: '#faf8f3' }}>
      <Navbar />
      <div style={{ paddingTop: 120 }}>
        {/* Hero */}
        <div style={{ textAlign: 'center', padding: '48px 24px 0' }}>
          <span style={{ display: 'inline-block', background: 'rgba(200,169,110,0.15)', border: '1px solid rgba(200,169,110,0.3)', color: '#a8883e', padding: '5px 16px', borderRadius: 100, fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 20 }}>Simple, Transparent Pricing</span>
          <h1 style={{ fontSize: 'clamp(2rem,5vw,3rem)', marginBottom: 16 }}>Legal help at every budget</h1>
          <p style={{ color: '#718096', fontSize: '1.05rem', maxWidth: 520, margin: '0 auto 32px' }}>Start free. Upgrade when you're ready. No hidden fees, no surprises.</p>

          {/* Toggle */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, background: 'white', border: '1.5px solid #e2d9c5', borderRadius: 100, padding: '6px 8px 6px 20px' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: annual ? '#718096' : '#0f1729' }}>Monthly</span>
            <div onClick={() => setAnnual(!annual)} style={{ width: 48, height: 26, background: annual ? '#c8a96e' : '#e2d9c5', borderRadius: 100, position: 'relative', cursor: 'pointer', transition: '0.3s' }}>
              <div style={{ width: 20, height: 20, background: 'white', borderRadius: '50%', position: 'absolute', top: 3, left: annual ? 25 : 3, transition: '0.3s', boxShadow: '0 1px 4px rgba(0,0,0,0.2)' }} />
            </div>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: annual ? '#0f1729' : '#718096' }}>Annual</span>
            <span style={{ background: '#276749', color: 'white', fontSize: '0.7rem', fontWeight: 700, padding: '3px 10px', borderRadius: 100 }}>Save 17%</span>
          </div>
        </div>

        {/* Plans */}
        <div style={{ maxWidth: 1200, margin: '48px auto 0', padding: '0 24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px,1fr))', gap: 24 }}>
            {PLANS.map(plan => (
              <div key={plan.slug} style={{ background: 'white', border: `2px solid ${plan.popular ? plan.color : '#e2d9c5'}`, borderRadius: 20, padding: 32, position: 'relative', overflow: 'hidden', transition: '0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 16px 48px rgba(15,23,41,0.12)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}>
                {plan.popular && (
                  <div style={{ position: 'absolute', top: 16, right: 16, background: '#c8a96e', color: '#0f1729', fontSize: '0.65rem', fontWeight: 800, padding: '4px 12px', borderRadius: 100, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Most Popular</div>
                )}
                <div style={{ fontSize: '2rem', marginBottom: 12 }}>{plan.icon}</div>
                <div style={{ fontSize: '0.78rem', fontWeight: 800, color: plan.color, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>{plan.name}</div>
                <div style={{ fontSize: '0.85rem', color: '#718096', marginBottom: 20 }}>{plan.description}</div>
                <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '2.5rem', fontWeight: 800, color: '#0f1729', marginBottom: 4 }}>
                  ${annual ? plan.annual > 0 ? (plan.annual / 12).toFixed(2) : 0 : plan.monthly}
                  <span style={{ fontSize: '1rem', fontWeight: 400, color: '#718096', fontFamily: 'DM Sans, sans-serif' }}>/mo</span>
                </div>
                {annual && plan.annual > 0 && <div style={{ fontSize: '0.8rem', color: '#718096', marginBottom: 4 }}>Billed ${plan.annual}/year</div>}
                {plan.monthly === 0 && <div style={{ fontSize: '0.8rem', color: '#276749', fontWeight: 600, marginBottom: 4 }}>Free forever</div>}

                <Link to={plan.monthly === 0 ? '/register' : '/register'} style={{ display: 'block', textAlign: 'center', padding: '12px 0', borderRadius: 10, background: plan.popular ? '#c8a96e' : '#0f1729', color: plan.popular ? '#0f1729' : 'white', fontWeight: 700, fontSize: '0.9rem', textDecoration: 'none', margin: '20px 0 24px', transition: '0.2s' }}
                  onMouseEnter={e => e.target.style.opacity = '0.9'} onMouseLeave={e => e.target.style.opacity = '1'}>
                  {plan.monthly === 0 ? 'Start Free' : 'Get Started'}
                </Link>

                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {plan.features.map((f, i) => (
                    <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: '0.875rem', color: f.ok ? '#2d3748' : '#a0aec0' }}>
                      <span style={{ flexShrink: 0, color: f.ok ? '#276749' : '#cbd5e0', fontWeight: 700 }}>{f.ok ? '✓' : '✗'}</span>
                      {f.text}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Comparison note */}
        <div style={{ textAlign: 'center', padding: '48px 24px', maxWidth: 700, margin: '0 auto' }}>
          <p style={{ color: '#718096', fontSize: '0.875rem' }}>All plans include SSL encryption, automatic backups, and access to our legal resource library. Need a custom plan? <a href="mailto:enterprise@lexova.com" style={{ color: '#a8883e', fontWeight: 600 }}>Contact us</a>.</p>
        </div>

        {/* FAQ */}
        <div style={{ maxWidth: 760, margin: '0 auto', padding: '0 24px 80px' }}>
          <h2 style={{ textAlign: 'center', marginBottom: 36 }}>Frequently Asked Questions</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {FAQ.map((item, i) => (
              <details key={i} style={{ background: 'white', borderRadius: 12, border: '1px solid #e2d9c5', overflow: 'hidden' }}>
                <summary style={{ padding: '18px 24px', fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer', color: '#0f1729', listStyle: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  {item.q} <span style={{ color: '#c8a96e' }}>+</span>
                </summary>
                <div style={{ padding: '0 24px 18px', fontSize: '0.875rem', color: '#4a5568', lineHeight: 1.7 }}>{item.a}</div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
