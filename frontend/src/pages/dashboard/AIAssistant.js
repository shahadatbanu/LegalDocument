import React, { useState, useRef, useEffect } from 'react';
import DashboardLayout from '../../components/shared/DashboardLayout';
import { aiAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const STARTER_PROMPTS = [
  { label: 'Form an LLC', prompt: 'What steps do I need to take to form an LLC in California?' },
  { label: 'Write a will', prompt: 'What do I need to include in a last will and testament?' },
  { label: 'NDA basics', prompt: 'Explain what a Non-Disclosure Agreement (NDA) is and when I need one.' },
  { label: 'Tenant rights', prompt: 'What are my rights as a tenant if my landlord is not making repairs?' },
  { label: 'Contractor agreement', prompt: 'What should be included in an independent contractor agreement?' },
  { label: 'Copyright basics', prompt: 'How do I protect my creative work under copyright law?' },
];

const DISCLAIMER = '⚠️ Lexova AI provides general legal information, not legal advice. Consult a licensed attorney for specific legal matters.';

const TypingDots = () => (
  <div style={{ display: 'flex', gap: 5, padding: '12px 16px', background: '#f0ece0', borderRadius: '4px 14px 14px 14px', width: 'fit-content', border: '1px solid #e2d9c5' }}>
    {[0,1,2].map(i => (
      <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: '#718096', animation: `pulse 1.4s ${i * 0.2}s ease-in-out infinite` }} />
    ))}
  </div>
);

export default function AIAssistant() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    { role: 'bot', content: `Hello ${user?.firstName || 'there'}! I'm Lexova AI, your legal assistant powered by GPT-4. I can help you understand legal concepts, suggest the right documents for your situation, and guide you through common legal processes.\n\n${DISCLAIMER}\n\nHow can I help you today?`, suggestions: STARTER_PROMPTS.map(s => s.label) }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [convId, setConvId] = useState(null);
  const [tab, setTab] = useState('chat');
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: msg }]);
    setLoading(true);
    try {
      const { data } = await aiAPI.chat({ message: msg, conversationId: convId });
      if (data.data.conversationId) setConvId(data.data.conversationId);
      setMessages(prev => [...prev, { role: 'bot', content: data.data.message, suggestions: data.data.suggestions || [] }]);
    } catch (err) {
      const errMsg = err.response?.data?.message || 'AI service unavailable. Please try again.';
      setMessages(prev => [...prev, { role: 'bot', content: `❌ ${errMsg}`, isError: true }]);
      toast.error(errMsg);
    } finally { setLoading(false); }
  };

  const plan = user?.subscription?.plan || 'free';
  const limitMap = { free: '10 queries/day', basic: '100 queries/day', pro: 'Unlimited', enterprise: 'Unlimited' };

  return (
    <DashboardLayout title="AI Legal Assistant">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24, height: 'calc(100vh - 200px)' }}>
        {/* Chat */}
        <div style={{ display: 'flex', flexDirection: 'column', background: 'white', borderRadius: 16, border: '1px solid #e2d9c5', overflow: 'hidden' }}>
          {/* AI Header */}
          <div style={{ background: 'linear-gradient(135deg, #0f1729, #162040)', padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(200,169,110,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>🤖</div>
            <div>
              <div style={{ color: 'white', fontWeight: 700, fontSize: '0.95rem' }}>Lexova AI Assistant</div>
              <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem' }}>Powered by GPT-4 · {limitMap[plan]}</div>
            </div>
            <button onClick={() => { setMessages([{ role: 'bot', content: 'Chat cleared. How can I help you?', suggestions: STARTER_PROMPTS.map(s => s.label) }]); setConvId(null); }}
              style={{ marginLeft: 'auto', background: 'rgba(255,255,255,0.1)', border: 'none', color: 'rgba(255,255,255,0.7)', padding: '6px 12px', borderRadius: 8, cursor: 'pointer', fontSize: '0.8rem' }}>
              Clear
            </button>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 16, background: '#fdfcfa' }}>
            {messages.map((msg, i) => (
              <div key={i} className={`ai-message-${msg.role === 'user' ? 'user' : 'bot'}`}>
                {msg.role === 'bot' && (
                  <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, #0f1729, #1a2744)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.875rem', flexShrink: 0, marginTop: 4 }}>🤖</div>
                    <div style={{ flex: 1 }}>
                      <div className="ai-bubble bot" style={{ whiteSpace: 'pre-wrap', maxWidth: '100%' }}>{msg.content}</div>
                      {msg.suggestions?.length > 0 && (
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                          {msg.suggestions.map((s, si) => (
                            <button key={si} onClick={() => send(s)} className="ai-suggestion">{s}</button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
                {msg.role === 'user' && (
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <div className="ai-bubble user">{msg.content}</div>
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, #0f1729, #1a2744)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.875rem', flexShrink: 0 }}>🤖</div>
                <TypingDots />
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Input */}
          <div style={{ padding: '16px 20px', borderTop: '1px solid #e2d9c5', background: 'white' }}>
            <div style={{ display: 'flex', gap: 10 }}>
              <textarea ref={inputRef} value={input} onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
                placeholder="Ask a legal question… (Enter to send, Shift+Enter for new line)"
                style={{ flex: 1, border: '1.5px solid #e2d9c5', borderRadius: 12, padding: '12px 16px', fontFamily: 'DM Sans, sans-serif', fontSize: '0.9rem', resize: 'none', outline: 'none', height: 52, lineHeight: 1.4 }}
                onFocus={e => e.target.style.borderColor = '#c8a96e'} onBlur={e => e.target.style.borderColor = '#e2d9c5'} />
              <button onClick={() => send()} disabled={!input.trim() || loading} className="btn btn-primary" style={{ alignSelf: 'flex-end', padding: '12px 20px', borderRadius: 12 }}>➤</button>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ background: 'white', borderRadius: 16, border: '1px solid #e2d9c5', padding: 20 }}>
            <h3 style={{ fontSize: '0.9rem', marginBottom: 14 }}>Suggested Topics</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {STARTER_PROMPTS.map(p => (
                <button key={p.label} onClick={() => send(p.prompt)}
                  style={{ background: '#faf8f3', border: '1px solid #e2d9c5', borderRadius: 8, padding: '10px 14px', cursor: 'pointer', textAlign: 'left', fontSize: '0.82rem', color: '#0f1729', fontWeight: 600, transition: '0.15s' }}
                  onMouseEnter={e => { e.target.style.background = 'rgba(200,169,110,0.1)'; e.target.style.borderColor = '#c8a96e'; }}
                  onMouseLeave={e => { e.target.style.background = '#faf8f3'; e.target.style.borderColor = '#e2d9c5'; }}>
                  {p.label} →
                </button>
              ))}
            </div>
          </div>
          <div style={{ background: 'white', borderRadius: 16, border: '1px solid #e2d9c5', padding: 20 }}>
            <h3 style={{ fontSize: '0.9rem', marginBottom: 12 }}>Document Analysis</h3>
            <p style={{ fontSize: '0.8rem', color: '#718096', marginBottom: 14 }}>Paste any contract or legal text to get an AI analysis of risks and key terms.</p>
            <textarea placeholder="Paste document text here…" style={{ width: '100%', border: '1.5px solid #e2d9c5', borderRadius: 8, padding: 10, fontFamily: 'DM Sans, sans-serif', fontSize: '0.8rem', height: 80, resize: 'none', outline: 'none', marginBottom: 10 }}
              onChange={e => e.target.dataset.val = e.target.value}
              onFocus={e => e.target.style.borderColor = '#c8a96e'} onBlur={e => e.target.style.borderColor = '#e2d9c5'} id="analyzeText" />
            <button className="btn btn-dark btn-full btn-sm" onClick={() => {
              const txt = document.getElementById('analyzeText')?.value;
              if (!txt) return toast.error('Paste some document text first');
              send(`Please analyze this legal document and identify key terms, obligations, and any potential risks:\n\n${txt.substring(0, 3000)}`);
            }}>🔍 Analyze Document</button>
          </div>
          <div style={{ background: '#faf8f3', borderRadius: 12, border: '1px solid #e2d9c5', padding: 16 }}>
            <div style={{ fontSize: '0.75rem', color: '#718096', lineHeight: 1.6 }}>{DISCLAIMER}</div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
