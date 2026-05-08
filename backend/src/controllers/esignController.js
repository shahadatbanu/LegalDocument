const Document = require('../models/Document');
const crypto = require('crypto');
const { sendEmail } = require('../services/emailService');
const { generatePDF } = require('../services/pdfService');

exports.sendForSignature = async (req, res, next) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found' });
    if (doc.owner.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'Not authorized' });

    const { signers, expiresIn = 30, signingOrder = false } = req.body;
    if (!signers?.length) return res.status(400).json({ success: false, message: 'At least one signer required' });

    doc.signatures = signers.map((s, i) => ({
      signerEmail: s.email, signerName: s.name, role: s.role || 'signer',
      order: i + 1, status: signingOrder && i > 0 ? 'pending' : 'sent',
      token: crypto.randomBytes(32).toString('hex'),
      sentAt: signingOrder && i > 0 ? null : new Date()
    }));

    doc.status = 'pending-signature';
    doc.signingOrder = signingOrder;
    doc.expiresAt = new Date(Date.now() + expiresIn * 24 * 60 * 60 * 1000);

    doc.auditTrail.push({
      action: 'sent-for-signature', actor: req.user._id,
      actorEmail: req.user.email, actorName: `${req.user.firstName} ${req.user.lastName}`,
      timestamp: new Date(), ipAddress: req.ip,
      details: { signerCount: signers.length, signingOrder }
    });

    await doc.save();

    // Send emails to first signers (or all if no order)
    const toNotify = signingOrder ? [doc.signatures[0]] : doc.signatures;
    for (const signer of toNotify) {
      const signingUrl = `${process.env.FRONTEND_URL}/sign/${doc._id}/${signer.token}`;
      await sendEmail({
        to: signer.signerEmail,
        subject: `Please sign: ${doc.title}`,
        template: 'signatureRequest',
        data: {
          signerName: signer.signerName, senderName: `${req.user.firstName} ${req.user.lastName}`,
          documentTitle: doc.title, signingUrl,
          expiresAt: doc.expiresAt.toLocaleDateString()
        }
      });
    }

    res.json({ success: true, message: 'Document sent for signature', data: { document: doc } });
  } catch (err) { next(err); }
};

exports.getSigningDocument = async (req, res, next) => {
  try {
    const { id, token } = req.params;
    const doc = await Document.findById(id);
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found' });

    const signer = doc.signatures.find(s => s.token === token);
    if (!signer) return res.status(403).json({ success: false, message: 'Invalid signing link' });
    if (doc.expiresAt && new Date() > doc.expiresAt) return res.status(410).json({ success: false, message: 'Signing link has expired' });
    if (signer.status === 'signed') return res.status(400).json({ success: false, message: 'Already signed' });
    if (signer.status === 'pending') return res.status(400).json({ success: false, message: 'Not yet your turn to sign' });

    // Mark as viewed
    if (signer.status === 'sent') {
      signer.status = 'viewed';
      signer.viewedAt = new Date();
      doc.auditTrail.push({
        action: 'viewed', actorEmail: signer.signerEmail, actorName: signer.signerName,
        timestamp: new Date(), ipAddress: req.ip,
        details: { signerEmail: signer.signerEmail }
      });
      await doc.save({ validateBeforeSave: false });
    }

    res.json({ success: true, data: { document: { title: doc.title, content: doc.content }, signer: { name: signer.signerName, email: signer.signerEmail } } });
  } catch (err) { next(err); }
};

exports.sign = async (req, res, next) => {
  try {
    const { id, token } = req.params;
    const { signatureData, signatureType } = req.body;
    const doc = await Document.findById(id);
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found' });

    const signerIdx = doc.signatures.findIndex(s => s.token === token);
    if (signerIdx === -1) return res.status(403).json({ success: false, message: 'Invalid signing link' });

    const signer = doc.signatures[signerIdx];
    if (['signed', 'declined'].includes(signer.status)) return res.status(400).json({ success: false, message: 'Already responded' });

    signer.status = 'signed';
    signer.signedAt = new Date();
    signer.signatureData = signatureData;
    signer.signatureType = signatureType;
    signer.ipAddress = req.ip;
    signer.userAgent = req.get('User-Agent');

    doc.auditTrail.push({
      action: 'signed', actorEmail: signer.signerEmail, actorName: signer.signerName,
      timestamp: new Date(), ipAddress: req.ip, details: { signatureType }
    });

    // Check if all signed
    const allSigned = doc.signatures.every(s => s.status === 'signed');
    if (allSigned) {
      doc.status = 'completed';
      doc.completedAt = new Date();
      doc.auditTrail.push({ action: 'completed', timestamp: new Date() });

      // Notify owner
      const owner = await require('../models/User').findById(doc.owner);
      if (owner) {
        await sendEmail({ to: owner.email, subject: `Document fully signed: ${doc.title}`, template: 'documentCompleted', data: { ownerName: owner.firstName, documentTitle: doc.title } });
      }
    } else if (doc.signingOrder) {
      // Notify next signer
      const nextSigner = doc.signatures[signerIdx + 1];
      if (nextSigner && nextSigner.status === 'pending') {
        nextSigner.status = 'sent';
        nextSigner.sentAt = new Date();
        const signingUrl = `${process.env.FRONTEND_URL}/sign/${doc._id}/${nextSigner.token}`;
        await sendEmail({ to: nextSigner.signerEmail, subject: `Please sign: ${doc.title}`, template: 'signatureRequest', data: { signerName: nextSigner.signerName, signingUrl } });
      }
      doc.status = 'partially-signed';
    } else {
      doc.status = 'partially-signed';
    }

    await doc.save();
    res.json({ success: true, message: 'Document signed successfully' });
  } catch (err) { next(err); }
};

exports.declineToSign = async (req, res, next) => {
  try {
    const { id, token } = req.params;
    const doc = await Document.findById(id);
    const signer = doc?.signatures.find(s => s.token === token);
    if (!doc || !signer) return res.status(404).json({ success: false, message: 'Not found' });

    signer.status = 'declined';
    signer.declinedAt = new Date();
    signer.declineReason = req.body.reason;
    doc.status = 'declined';

    doc.auditTrail.push({
      action: 'declined', actorEmail: signer.signerEmail, actorName: signer.signerName,
      timestamp: new Date(), details: { reason: req.body.reason }
    });
    await doc.save();
    res.json({ success: true, message: 'Signature declined' });
  } catch (err) { next(err); }
};

exports.getAuditTrail = async (req, res, next) => {
  try {
    const doc = await Document.findById(req.params.id).select('auditTrail title owner signatures');
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found' });
    if (doc.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    res.json({ success: true, data: { auditTrail: doc.auditTrail, title: doc.title } });
  } catch (err) { next(err); }
};
