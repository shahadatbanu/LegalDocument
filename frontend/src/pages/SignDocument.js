import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { esignAPI } from '../utils/api';
import toast from 'react-hot-toast';
import { Toaster } from 'react-hot-toast';

export default function SignDocument() {
  const { documentId, token } = useParams();
  const [state, setState] = useState('loading'); // loading | ready | signed | declined | expired | error
  const [doc, setDoc] = useState(null);
  const [signer, setSigner] = useState(null);
  const [sigMode, setSigMode] = useState('draw');
  const [typedSig, setTypedSig] = useState('');
  const [sigFont, setSigFont] = useState('cursive');
  const [declineReason, setDeclineReason] = useState('');
  const [showDecline, setShowDecline] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const canvasRef = useRef(null);
  const isDrawing = useRef(false);

  useEffect(() => {
    esignAPI.getSigningDoc(documentId, token)
      .then(({ data }) => { setDoc(data.data.document); setSigner(data.data.signer); setState('ready'); })
      .catch(err => {
        const msg = err.response?.data?.message || '';
        if (msg.includes('expired')) setState('expired');
        else if (msg.includes('signed')) setState('signed');
        else setState('error');
      });
  }, [documentId, token]);

  // Canvas drawing
  const getPos = (e, canvas) => {
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches?.[0];
    return { x: (touch?.clientX ?? e.clientX) - rect.left, y: (touch?.clientY ?? e.clientY) - rect.top };
  };
  const startDraw = (e) => { isDrawing.current = true; const ctx = canvasRef.current.getContext('2d'); const pos = getPos(e, canvasRef.current); ctx.beginPath(); ctx.moveTo(pos.x, pos.y); };
  const draw = (e) => { if (!isDrawing.current) return; e.preventDefault(); const ctx = canvasRef.current.getContext('2d'); const pos = getPos(e, canvasRef.current); ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.strokeStyle = '#0f1729'; ctx.lineTo(pos.x, pos.y); ctx.stroke(); };
  const stopDraw = () => { isDrawing.current = false; };
  const clearCanvas = () => { const ctx = canvasRef.current.getContext('2d'); ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height); };

  const getSignatureData = () => {
    if (sigMode === 'draw') return canvasRef.current?.toDataURL('image/png');
    if (sigMode === 'type' && typedSig) {
      const canvas = document.createElement('canvas'); canvas.width = 400; canvas.height = 120;
      const ctx = canvas.getContext('2d'); ctx.fillStyle = 'white'; ctx.fillRect(0,0,400,120);
      ctx.font = `48px ${sigFont}`; ctx.fillStyle = '#0f1729'; ctx.textAlign = 'center'; ctx.fillText(typedSig, 200, 80);
      return canvas.toDataURL('image/png');
    }
    return null;
  };

  const handleSign = async () => {
    const sigData = getSignatureData();
    if (!sigData || (sigMode === 'draw' && canvasRef.current)) {
      if (sigMode === 'draw') {
        const ctx = canvasRef.current.getContext('2d');
        const imageData = ctx.getImageData(0, 0, canvasRef.current.width, canvasRef.current.height);
        const hasContent = imageData.data.some((val, i) => i % 4 !== 3 && val !== 255);
        if (!hasContent) { toast.error('Please draw your signature'); return; }
      }
      if (sigMode === 'type' && !typedSig.trim()) { toast.error('Please type your signature'); return; }
    }
    setSubmitting(true);
    try {
      await esignAPI.sign(documentId, token, { signatureData: sigData, signatureType: sigMode });
      setState('signed');
    } catch (err) { toast.error(err.response?.data?.message || 'Signing failed'); }
    finally { setSubmitting(false); }
  };

  const handleDecline = async () => {
    setSubmitting(true);
    try {
      await esignAPI.decline(documentId, token, { reason: declineReason });
      setState('declined');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const StatusPage = ({ icon, title, message, color }) => (
    <div style={{ textAlign: 'center', padding: 60 }}>
      <div style={{ fontSize: '4rem', marginBottom: 20 }}>{icon}</div>
      <h2 style={{ color, marginBottom: 12 }}>{title}</h2>
      <p style={{ color: '#718096', maxWidth: 400, margin: '0 auto 24px' }}>{message}</p>
      <Link to="/" className="btn btn-primary">Go to Lexova</Link>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: '#faf8f3' }}>
      <Toaster position="top-right" />
      {/* Header */}
      <header style={{ background: '#0f1729', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link to="/" style={{ fontFamily: 'Playfair Display,serif', fontSize: '1.5rem', fontWeight: 800, color: '#c8a96e', textDecoration: 'none' }}>LEX<span style={{ color: 'white' }}>OVA</span></Link>
        <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>🔒 Secure document signing</div>
      </header>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px' }}>
        {state === 'loading' && <div style={{ textAlign: 'center', padding: 80 }}><div style={{ width: 48, height: 48, border: '3px solid #e2d9c5', borderTopColor: '#c8a96e', borderRadius: '50%', animation: 'spin 0.7s linear infinite', margin: '0 auto 16px' }} /><p style={{ color: '#718096' }}>Loading document…</p></div>}
        {state === 'signed' && <StatusPage icon="✅" title="Document Signed Successfully!" message="Your signature has been recorded. All parties will receive a confirmation email." color="#276749" />}
        {state === 'declined' && <StatusPage icon="❌" title="Signature Declined" message="You have declined to sign this document. The sender has been notified." color="#c53030" />}
        {state === 'expired' && <StatusPage icon="⏰" title="Signing Link Expired" message="This signing link has expired. Please contact the sender to request a new one." color="#d97706" />}
        {state === 'error' && <StatusPage icon="⚠️" title="Invalid Signing Link" message="This signing link is invalid or has already been used." color="#c53030" />}

        {state === 'ready' && doc && (
          <>
            {/* Info banner */}
            <div style={{ background: 'white', border: '1px solid #e2d9c5', borderRadius: 14, padding: '18px 24px', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ fontSize: '1.75rem' }}>📄</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: '1rem', color: '#0f1729' }}>{doc.title}</div>
                {signer && <div style={{ fontSize: '0.8rem', color: '#718096', marginTop: 4 }}>Signing as: <strong>{signer.name}</strong> ({signer.email})</div>}
              </div>
              <span style={{ padding: '4px 14px', borderRadius: 100, background: '#fffbeb', color: '#d97706', fontSize: '0.75rem', fontWeight: 700 }}>Awaiting your signature</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>
              {/* Document preview */}
              <div style={{ background: 'white', border: '1px solid #e2d9c5', borderRadius: 16, padding: '40px 48px' }}>
                <div style={{ textAlign: 'center', marginBottom: 28, paddingBottom: 20, borderBottom: '2px solid #0f1729' }}>
                  <div style={{ fontFamily: 'Playfair Display,serif', fontSize: '1.25rem', fontWeight: 800, color: '#c8a96e' }}>LEXOVA LEGAL</div>
                </div>
                <div dangerouslySetInnerHTML={{ __html: doc.content }} style={{ lineHeight: 1.8, fontSize: '0.9rem', color: '#2d3748' }} />
              </div>

              {/* Signature panel */}
              <div style={{ position: 'sticky', top: 24 }}>
                <div style={{ background: 'white', border: '1px solid #e2d9c5', borderRadius: 16, overflow: 'hidden', marginBottom: 12 }}>
                  <div style={{ background: 'linear-gradient(135deg, #0f1729, #1a2744)', padding: '16px 20px' }}>
                    <h3 style={{ color: 'white', margin: 0, fontSize: '0.95rem' }}>Your Signature</h3>
                    <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem', margin: '4px 0 0' }}>Legally binding under ESIGN Act & UETA</p>
                  </div>
                  <div style={{ padding: 20 }}>
                    {/* Mode tabs */}
                    <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
                      {[['draw','✏️ Draw'],['type','⌨️ Type']].map(([m,l]) => (
                        <button key={m} onClick={() => setSigMode(m)} style={{ flex: 1, padding: '8px 0', borderRadius: 8, border: `1.5px solid ${sigMode===m?'#0f1729':'#e2d9c5'}`, background: sigMode===m?'#0f1729':'white', color: sigMode===m?'#c8a96e':'#718096', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}>{l}</button>
                      ))}
                    </div>

                    {sigMode === 'draw' && (
                      <div>
                        <div style={{ border: '2px dashed #e2d9c5', borderRadius: 10, background: '#fdfcfa', marginBottom: 8 }}>
                          <canvas ref={canvasRef} width={280} height={120} style={{ display: 'block', touchAction: 'none', cursor: 'crosshair', borderRadius: 8 }}
                            onMouseDown={startDraw} onMouseMove={draw} onMouseUp={stopDraw} onMouseLeave={stopDraw}
                            onTouchStart={startDraw} onTouchMove={draw} onTouchEnd={stopDraw} />
                        </div>
                        <button onClick={clearCanvas} style={{ fontSize: '0.75rem', color: '#718096', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>Clear</button>
                      </div>
                    )}

                    {sigMode === 'type' && (
                      <div>
                        <input className="form-control" placeholder="Type your full name" value={typedSig} onChange={e => setTypedSig(e.target.value)} style={{ marginBottom: 10 }} />
                        <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                          {['cursive','Georgia','Times New Roman'].map(f => (
                            <button key={f} onClick={() => setSigFont(f)} style={{ flex: 1, padding: '6px 4px', borderRadius: 6, border: `1.5px solid ${sigFont===f?'#c8a96e':'#e2d9c5'}`, background: sigFont===f?'rgba(200,169,110,0.1)':'white', cursor: 'pointer', fontFamily: f, fontSize: '0.8rem', color: '#0f1729' }}>Aa</button>
                          ))}
                        </div>
                        {typedSig && <div style={{ border: '1px solid #e2d9c5', borderRadius: 8, padding: '16px', textAlign: 'center', fontFamily: sigFont, fontSize: '1.5rem', color: '#0f1729', background: '#fdfcfa' }}>{typedSig}</div>}
                      </div>
                    )}

                    <button onClick={handleSign} disabled={submitting} className="btn btn-primary btn-full" style={{ marginTop: 16, padding: '12px 0' }}>
                      {submitting ? '⏳ Signing…' : '✍️ Sign Document'}
                    </button>
                    <button onClick={() => setShowDecline(true)} className="btn btn-ghost btn-full btn-sm" style={{ marginTop: 8, color: '#c53030' }}>Decline to Sign</button>
                  </div>
                </div>

                <div style={{ background: '#f7f3ee', borderRadius: 10, padding: 14, fontSize: '0.75rem', color: '#718096', lineHeight: 1.7 }}>
                  🔒 By signing, you agree this is a legal representation of your signature and consent to do business electronically.
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Decline modal */}
      {showDecline && (
        <div className="modal-overlay" onClick={() => setShowDecline(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 440 }}>
            <div className="modal-header"><h3>Decline to Sign</h3><button className="modal-close" onClick={() => setShowDecline(false)}>✕</button></div>
            <div className="modal-body">
              <p style={{ color: '#718096', marginBottom: 16, fontSize: '0.875rem' }}>Please let the sender know why you're declining.</p>
              <div className="form-group">
                <label className="form-label">Reason (optional)</label>
                <textarea className="form-control" rows={3} value={declineReason} onChange={e => setDeclineReason(e.target.value)} placeholder="e.g. I need to review the terms further…" />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowDecline(false)}>Cancel</button>
              <button onClick={handleDecline} disabled={submitting} className="btn btn-danger">{submitting ? 'Declining…' : 'Decline to Sign'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
