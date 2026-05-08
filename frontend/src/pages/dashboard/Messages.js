import React, { useState, useEffect, useRef, useCallback } from 'react';
import DashboardLayout from '../../components/shared/DashboardLayout';
import { chatAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const MOCK_CONVS = [
  { _id: 'c1', participants: [{ _id: 'u2', firstName: 'Sarah', lastName: 'Mitchell' }], lastMessage: { content: 'Thank you for the documents!', createdAt: new Date(Date.now() - 3600000) }, unread: 2 },
  { _id: 'c2', participants: [{ _id: 'u3', firstName: 'Marcus', lastName: 'Johnson' }], lastMessage: { content: 'Can we schedule a follow-up?', createdAt: new Date(Date.now() - 86400000) }, unread: 0 },
  { _id: 'c3', participants: [{ _id: 'u4', firstName: 'Lexova', lastName: 'Support' }], lastMessage: { content: 'How can we help you today?', createdAt: new Date(Date.now() - 172800000) }, unread: 0 },
];

const MOCK_MESSAGES = {
  c1: [
    { _id: 'm1', sender: { _id: 'u2', firstName: 'Sarah' }, content: 'Hello! I received your documents and am reviewing them now.', createdAt: new Date(Date.now() - 7200000) },
    { _id: 'm2', sender: { _id: 'me' }, content: 'Great, please let me know if you need anything else.', createdAt: new Date(Date.now() - 7000000) },
    { _id: 'm3', sender: { _id: 'u2', firstName: 'Sarah' }, content: 'Thank you for the documents!', createdAt: new Date(Date.now() - 3600000) },
  ],
  c2: [
    { _id: 'm4', sender: { _id: 'u3', firstName: 'Marcus' }, content: 'Your lease review is complete. I found 3 clauses to discuss.', createdAt: new Date(Date.now() - 172800000) },
    { _id: 'm5', sender: { _id: 'me' }, content: 'Perfect, thanks. What were the main concerns?', createdAt: new Date(Date.now() - 170000000) },
    { _id: 'm6', sender: { _id: 'u3', firstName: 'Marcus' }, content: 'Can we schedule a follow-up?', createdAt: new Date(Date.now() - 86400000) },
  ],
  c3: [
    { _id: 'm7', sender: { _id: 'u4', firstName: 'Lexova' }, content: 'Welcome to Lexova! How can we help you today?', createdAt: new Date(Date.now() - 172800000) },
  ],
};

export default function Messages() {
  const { user } = useAuth();
  const [convs, setConvs] = useState(MOCK_CONVS);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    chatAPI.getConversations().then(({ data }) => {
      if (data.data.conversations?.length) setConvs(data.data.conversations);
    }).catch(() => {});
  }, []);

  const loadMessages = useCallback(async (conv) => {
    setActiveConv(conv);
    const mockMsgs = MOCK_MESSAGES[conv._id] || [];
    setMessages(mockMsgs);
    try {
      const { data } = await chatAPI.getMessages(conv._id);
      if (data.data.messages?.length) setMessages(data.data.messages);
    } catch {}
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  }, []);

  const sendMessage = async () => {
    if (!input.trim() || !activeConv || sending) return;
    const content = input.trim();
    setInput('');
    setSending(true);
    const optimistic = { _id: `opt-${Date.now()}`, sender: { _id: 'me', firstName: user?.firstName }, content, createdAt: new Date(), optimistic: true };
    setMessages(prev => [...prev, optimistic]);
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
    try {
      const { data } = await chatAPI.sendMessage(activeConv._id, { content });
      setMessages(prev => prev.map(m => m._id === optimistic._id ? data.data.message : m));
    } catch { toast.error('Failed to send'); setMessages(prev => prev.filter(m => m._id !== optimistic._id)); }
    finally { setSending(false); }
  };

  const isMine = (msg) => msg.sender?._id === 'me' || msg.sender?._id === user?._id;
  const getInitials = (p) => `${p.firstName?.[0] || ''}${p.lastName?.[0] || ''}`.toUpperCase();
  const getOtherParticipant = (conv) => conv.participants?.find(p => p._id !== user?._id) || conv.participants?.[0] || {};

  return (
    <DashboardLayout title="Messages">
      <div className="chat-layout" style={{ height: 'calc(100vh - 200px)' }}>
        {/* Conversations list */}
        <div className="chat-sidebar">
          <div style={{ padding: '16px', borderBottom: '1px solid #e2d9c5' }}>
            <input className="form-control" placeholder="Search conversations…" style={{ fontSize: '0.85rem' }} />
          </div>
          {convs.map(conv => {
            const other = getOtherParticipant(conv);
            const initials = getInitials(other);
            return (
              <div key={conv._id} className={`chat-list-item ${activeConv?._id === conv._id ? 'active' : ''}`} onClick={() => loadMessages(conv)}>
                <div className="avatar avatar-md" style={{ flexShrink: 0 }}>{initials}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.875rem', color: '#0f1729' }}>{other.firstName} {other.lastName}</div>
                    {conv.lastMessage && <div style={{ fontSize: '0.7rem', color: '#a0aec0' }}>{new Date(conv.lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>}
                  </div>
                  {conv.lastMessage && <div style={{ fontSize: '0.8rem', color: '#718096', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{conv.lastMessage.content}</div>}
                  {conv.unread > 0 && <div style={{ display: 'inline-block', background: '#c8a96e', color: '#0f1729', borderRadius: '50%', width: 18, height: 18, fontSize: '0.65rem', fontWeight: 700, textAlign: 'center', lineHeight: '18px', marginTop: 4 }}>{conv.unread}</div>}
                </div>
              </div>
            );
          })}
        </div>

        {/* Chat area */}
        {activeConv ? (
          <div className="chat-main">
            <div className="chat-header">
              <div className="avatar avatar-sm">{getInitials(getOtherParticipant(activeConv))}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f1729' }}>
                  {getOtherParticipant(activeConv).firstName} {getOtherParticipant(activeConv).lastName}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#48bb78' }}>● Online</div>
              </div>
              <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
                <button className="btn btn-ghost btn-sm">📞</button>
                <button className="btn btn-ghost btn-sm">📹</button>
              </div>
            </div>
            <div className="chat-messages">
              {messages.map(msg => (
                <div key={msg._id} style={{ display: 'flex', justifyContent: isMine(msg) ? 'flex-end' : 'flex-start', gap: 8 }}>
                  {!isMine(msg) && <div className="avatar avatar-sm" style={{ flexShrink: 0, alignSelf: 'flex-end' }}>{msg.sender?.firstName?.[0] || '?'}</div>}
                  <div>
                    <div className={`message-bubble ${isMine(msg) ? 'sent' : 'received'}`} style={{ opacity: msg.optimistic ? 0.7 : 1 }}>{msg.content}</div>
                    <div style={{ fontSize: '0.7rem', color: '#a0aec0', marginTop: 4, textAlign: isMine(msg) ? 'right' : 'left' }}>
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              ))}
              {typing && <div style={{ display: 'flex', gap: 4, padding: '8px 14px', background: 'white', borderRadius: 16, width: 'fit-content', border: '1px solid #e2d9c5' }}>{[0,1,2].map(i => <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: '#718096', animation: `pulse 1.2s ${i * 0.2}s infinite` }} />)}</div>}
              <div ref={messagesEndRef} />
            </div>
            <div className="chat-input">
              <button className="btn btn-ghost btn-sm" style={{ padding: 8 }}>📎</button>
              <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()} placeholder="Type a message…" style={{ flex: 1, border: '1.5px solid #e2d9c5', borderRadius: 100, padding: '10px 18px', fontFamily: 'DM Sans, sans-serif', fontSize: '0.9rem', outline: 'none' }}
                onFocus={e => e.target.style.borderColor = '#c8a96e'} onBlur={e => e.target.style.borderColor = '#e2d9c5'} />
              <button onClick={sendMessage} disabled={!input.trim() || sending} className="btn btn-primary btn-sm" style={{ borderRadius: 100, padding: '8px 18px' }}>
                ➤
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, background: '#faf8f3' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '3rem', marginBottom: 16 }}>💬</div>
              <h3 style={{ color: '#0f1729', marginBottom: 8 }}>Select a conversation</h3>
              <p style={{ color: '#718096', fontSize: '0.875rem' }}>Choose from your existing conversations or book a lawyer to start chatting.</p>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
