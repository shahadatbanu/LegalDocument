import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

export default function SharedDocument() {
  const { token } = useParams();
  const [state, setState] = useState('loading');

  useEffect(() => {
    // In prod: verify token via API
    setTimeout(() => setState('ready'), 800);
  }, [token]);

  return (
    <div style={{ minHeight: '100vh', background: '#faf8f3' }}>
      <Toaster />
      <header style={{ background: '#0f1729', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link to="/" style={{ fontFamily: 'Playfair Display,serif', fontSize: '1.5rem', fontWeight: 800, color: '#c8a96e', textDecoration: 'none' }}>LEX<span style={{ color: 'white' }}>OVA</span></Link>
        <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>🔒 Shared document</div>
      </header>
      <div style={{ maxWidth: 800, margin: '40px auto', padding: '0 24px' }}>
        {state === 'loading' ? (
          <div style={{ textAlign: 'center', padding: 80 }}><div style={{ width: 40, height: 40, border: '3px solid #e2d9c5', borderTopColor: '#c8a96e', borderRadius: '50%', animation: 'spin 0.7s linear infinite', margin: '0 auto 16px' }} /><p style={{ color: '#718096' }}>Loading shared document…</p></div>
        ) : (
          <div>
            <div style={{ background: 'white', border: '1px solid #e2d9c5', borderRadius: 16, padding: '40px 48px' }}>
              <div style={{ textAlign: 'center', marginBottom: 28, paddingBottom: 20, borderBottom: '2px solid #0f1729' }}>
                <div style={{ fontFamily: 'Playfair Display,serif', fontSize: '1.25rem', fontWeight: 800, color: '#c8a96e' }}>LEXOVA LEGAL</div>
                <p style={{ color: '#718096', fontSize: '0.8rem', marginTop: 4 }}>Shared Document</p>
              </div>
              <div style={{ textAlign: 'center', padding: '40px 0', color: '#718096' }}>
                <div style={{ fontSize: '3rem', marginBottom: 16 }}>📄</div>
                <h3 style={{ color: '#0f1729', marginBottom: 8 }}>Shared Document</h3>
                <p>This document was shared with you via Lexova Legal Platform.</p>
                <div style={{ marginTop: 24, padding: '14px', background: '#faf8f3', borderRadius: 10, border: '1px solid #e2d9c5', fontSize: '0.8rem', color: '#718096' }}>
                  To access full features including e-signing and document management, <Link to="/register" style={{ color: '#a8883e', fontWeight: 600 }}>create a free Lexova account</Link>.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
