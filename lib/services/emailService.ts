import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

export const emailService = {
  async sendVerificationEmail(email: string, token: string) {
    const verificationUrl = `${process.env.NEXT_PUBLIC_API_URL}/verify-email?token=${token}`;
    return transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Verify your Lexova email',
      html: `
        <h2>Email Verification</h2>
        <p>Click the link below to verify your email:</p>
        <a href="${verificationUrl}">Verify Email</a>
        <p>Link expires in 24 hours.</p>
      `
    });
  },

  async sendPasswordReset(email: string, token: string) {
    const resetUrl = `${process.env.NEXT_PUBLIC_API_URL}/reset-password?token=${token}`;
    return transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Password Reset - Lexova',
      html: `
        <h2>Password Reset Request</h2>
        <p>Click the link below to reset your password:</p>
        <a href="${resetUrl}">Reset Password</a>
        <p>Link expires in 1 hour. If you didn't request this, ignore this email.</p>
      `
    });
  },

  async sendConsultationConfirmation(email: string, lawyerName: string, date: string, meetingUrl: string) {
    return transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Consultation Confirmed - Lexova',
      html: `
        <h2>Consultation Confirmed</h2>
        <p>Your consultation with ${lawyerName} is confirmed.</p>
        <p><strong>Date:</strong> ${date}</p>
        <p><strong>Meeting URL:</strong> <a href="${meetingUrl}">${meetingUrl}</a></p>
      `
    });
  },

  async sendDocumentSignatureRequest(email: string, documentTitle: string, signingUrl: string) {
    return transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Document Signature Request - Lexova',
      html: `
        <h2>Signature Request</h2>
        <p>You've been asked to sign the document: <strong>${documentTitle}</strong></p>
        <p><a href="${signingUrl}">Sign Document</a></p>
        <p>Please complete signing within 30 days.</p>
      `
    });
  }
};
