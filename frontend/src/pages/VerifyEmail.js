import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { authAPI } from '../utils/api';

export default function VerifyEmail() {
  const { token } = useParams();
  const [status, setStatus] = useState('loading');
  useEffect(() => {
    authAPI.verifyEmail(token).then(() => setStatus('success')).catch(() => setStatus('error'));
  }, [token]);
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#faf8f3' }}>
      <div style={{ textAlign: 'center', padding: 48 }}>
        {status === 'loading' && <div>Verifying your email...</div>}
        {status === 'success' && (<><div style={{ fontSize: '4rem' }}>✅</div><h2 style={{ marginTop: 16 }}>Email Verified!</h2><p style={{ color: '#718096', marginTop: 8 }}>Your account is ready.</p><Link to="/login" className="btn btn-primary btn-lg" style={{ marginTop: 24 }}>Sign In</Link></>)}
        {status === 'error' && (<><div style={{ fontSize: '4rem' }}>❌</div><h2 style={{ marginTop: 16 }}>Verification Failed</h2><p style={{ color: '#718096', marginTop: 8 }}>Link may have expired.</p><Link to="/login" className="btn btn-primary btn-lg" style={{ marginTop: 24 }}>Back to Login</Link></>)}
      </div>
    </div>
  );
}
