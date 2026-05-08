/**
 * EMAIL SERVICE — No SMTP required by default.
 * In development: logs emails to console.
 * In production: set SMTP_HOST env var to enable real email sending.
 */
const nodemailer = require('nodemailer');

// Build transporter based on environment
const getTransporter = () => {
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    // Real SMTP (Gmail, SendGrid, etc.)
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  // Development: log to console, no real sending
  return null;
};

// HTML email templates
const buildHTML = (template, data) => {
  const header = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e2d9c5;border-radius:12px;overflow:hidden">
    <div style="background:#0f1729;padding:24px 32px;text-align:center">
      <div style="font-family:Georgia,serif;font-size:1.75rem;font-weight:800;color:#c8a96e;letter-spacing:0.05em">LEXOVA</div>
      <div style="color:rgba(255,255,255,0.5);font-size:0.75rem;margin-top:4px">Legal Services Platform</div>
    </div>
    <div style="padding:32px;background:#faf8f3">`;
  const footer = `</div>
    <div style="background:#f0ece0;padding:16px 32px;text-align:center;font-size:0.75rem;color:#718096">
      © 2025 Lexova Legal Platform · <a href="#" style="color:#a8883e">Unsubscribe</a>
    </div></div>`;

  const templates = {
    emailVerification: () => `${header}
      <h2 style="color:#0f1729;margin-bottom:8px">Welcome to Lexova, ${data.name}! 🎉</h2>
      <p style="color:#4a5568">Please verify your email address to get started.</p>
      <div style="text-align:center;margin:28px 0">
        <a href="${data.verifyUrl}" style="background:#c8a96e;color:#0f1729;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:700;display:inline-block">✅ Verify My Email</a>
      </div>
      <p style="color:#718096;font-size:0.8rem">Link expires in 24 hours. If you didn't create this account, ignore this email.</p>
    ${footer}`,

    passwordReset: () => `${header}
      <h2 style="color:#0f1729;margin-bottom:8px">Reset Your Password</h2>
      <p style="color:#4a5568">Hi ${data.name}, click the button below to reset your password.</p>
      <div style="text-align:center;margin:28px 0">
        <a href="${data.resetUrl}" style="background:#c8a96e;color:#0f1729;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:700;display:inline-block">🔑 Reset Password</a>
      </div>
      <p style="color:#718096;font-size:0.8rem">⚠️ This link expires in 10 minutes. If you didn't request this, ignore this email.</p>
    ${footer}`,

    signatureRequest: () => `${header}
      <h2 style="color:#0f1729;margin-bottom:8px">Signature Requested ✍️</h2>
      <p style="color:#4a5568">Hi ${data.signerName},</p>
      <p style="color:#4a5568"><strong>${data.senderName || 'Someone'}</strong> has requested your signature on:</p>
      <div style="background:white;border:1px solid #e2d9c5;border-radius:8px;padding:16px;margin:20px 0">
        <strong style="color:#0f1729">📄 ${data.documentTitle}</strong>
        ${data.expiresAt ? `<div style="font-size:0.8rem;color:#718096;margin-top:4px">Expires: ${data.expiresAt}</div>` : ''}
      </div>
      <div style="text-align:center;margin:24px 0">
        <a href="${data.signingUrl}" style="background:#c8a96e;color:#0f1729;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:700;display:inline-block">Review & Sign Document →</a>
      </div>
    ${footer}`,

    documentCompleted: () => `${header}
      <h2 style="color:#0f1729;margin-bottom:8px">Document Fully Signed! ✅</h2>
      <p style="color:#4a5568">Hi ${data.ownerName},</p>
      <p style="color:#4a5568">Your document <strong>${data.documentTitle}</strong> has been signed by all parties.</p>
      <p style="color:#4a5568">You can download the completed document from your Lexova dashboard.</p>
    ${footer}`,

    documentShare: () => `${header}
      <h2 style="color:#0f1729;margin-bottom:8px">Document Shared With You 📄</h2>
      <p style="color:#4a5568"><strong>${data.senderName}</strong> has shared a document with you.</p>
      <div style="background:white;border:1px solid #e2d9c5;border-radius:8px;padding:16px;margin:20px 0">
        <strong style="color:#0f1729">${data.documentTitle}</strong>
        <div style="font-size:0.8rem;color:#718096;margin-top:4px">Permission: ${data.permission}</div>
      </div>
      <div style="text-align:center;margin:24px 0">
        <a href="${data.shareUrl}" style="background:#c8a96e;color:#0f1729;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:700;display:inline-block">View Document →</a>
      </div>
    ${footer}`,

    lawyerApproved: () => `${header}
      <h2 style="color:#0f1729;margin-bottom:8px">Your Lawyer Profile is Approved! ⚖️</h2>
      <p style="color:#4a5568">Congratulations, ${data.name}! Your lawyer profile has been verified and is now live on the Lexova marketplace.</p>
      <p style="color:#4a5568">Clients can now find and book consultations with you.</p>
    ${footer}`,

    lawyerRejected: () => `${header}
      <h2 style="color:#0f1729;margin-bottom:8px">Profile Verification Update</h2>
      <p style="color:#4a5568">Hi ${data.name}, we were unable to verify your lawyer profile at this time.</p>
      ${data.reason ? `<p style="color:#4a5568"><strong>Reason:</strong> ${data.reason}</p>` : ''}
      <p style="color:#4a5568">Please update your profile and resubmit for review.</p>
    ${footer}`,
  };

  return (templates[template] || templates.emailVerification)();
};

exports.sendEmail = async ({ to, subject, template, data, html: rawHtml }) => {
  const html = rawHtml || buildHTML(template, data || {});
  const subject_ = subject || (data?.documentTitle ? `Lexova: ${data.documentTitle}` : 'Lexova Legal Platform');

  const transporter = getTransporter();

  if (!transporter) {
    // Development mode: log to console
    console.log('\n📧 ─── EMAIL (Console Mode) ───────────────────────');
    console.log(`  To:      ${to}`);
    console.log(`  Subject: ${subject_}`);
    console.log(`  Template: ${template || 'custom'}`);
    if (data) {
      const relevantData = Object.fromEntries(Object.entries(data).filter(([k]) => ['name','verifyUrl','resetUrl','signingUrl','shareUrl','documentTitle'].includes(k)));
      if (Object.keys(relevantData).length) console.log('  Data:', JSON.stringify(relevantData));
    }
    console.log('  ✅ Email logged (set SMTP_HOST to send real emails)');
    console.log('───────────────────────────────────────────────────\n');
    return;
  }

  await transporter.sendMail({
    from: `"Lexova Legal" <${process.env.EMAIL_FROM || process.env.SMTP_USER}>`,
    to, subject: subject_, html,
  });
  console.log(`📧 Email sent to ${to}`);
};
