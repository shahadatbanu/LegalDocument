const Document = require('../models/Document');
const Template = require('../models/Template');
const { generatePDF } = require('../services/pdfService');
const { uploadToS3, getSignedUrl, deleteFromS3 } = require('../services/storageService');
const { sendEmail } = require('../services/emailService');
const crypto = require('crypto');
const uuid = require('uuid');

// Helper to compile template with form data
const compileTemplate = (templateContent, formData) => {
  let compiled = templateContent;
  const data = Object.fromEntries(formData);
  Object.entries(data).forEach(([key, value]) => {
    const regex = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
    compiled = compiled.replace(regex, value || '');
  });
  return compiled;
};

// Add audit event
const addAuditEvent = (document, action, user, req, details = {}) => {
  document.auditTrail.push({
    action, actor: user._id, actorEmail: user.email,
    actorName: `${user.firstName} ${user.lastName}`,
    timestamp: new Date(), ipAddress: req.ip,
    userAgent: req.get('User-Agent'), details
  });
};

exports.createDocument = async (req, res, next) => {
  try {
    const { title, templateId, formData, description } = req.body;
    let content = '', category = 'general', rawContent = '';

    if (templateId) {
      const template = await Template.findById(templateId);
      if (!template) return res.status(404).json({ success: false, message: 'Template not found' });
      rawContent = template.content;
      content = compileTemplate(template.content, new Map(Object.entries(formData || {})));
      category = template.category;
      await Template.findByIdAndUpdate(templateId, { $inc: { usageCount: 1 } });
    } else {
      content = req.body.content || '';
    }

    const doc = new Document({
      title, description, owner: req.user._id,
      template: templateId, category, content, rawContent,
      formData: new Map(Object.entries(formData || {})), status: 'draft'
    });

    addAuditEvent(doc, 'created', req.user, req);
    await doc.save();

    res.status(201).json({ success: true, data: { document: doc } });
  } catch (err) { next(err); }
};

exports.getDocuments = async (req, res, next) => {
  try {
    const { status, category, page = 1, limit = 20, search } = req.query;
    const query = { owner: req.user._id };
    if (status) query.status = status;
    if (category) query.category = category;
    if (search) query.title = { $regex: search, $options: 'i' };

    const total = await Document.countDocuments(query);
    const docs = await Document.find(query)
      .populate('template', 'name category icon')
      .sort({ updatedAt: -1 })
      .skip((page - 1) * limit).limit(parseInt(limit));

    res.json({ success: true, data: { documents: docs, total, page: parseInt(page), pages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
};

exports.getDocument = async (req, res, next) => {
  try {
    const doc = await Document.findOne({ _id: req.params.id })
      .populate('owner', 'firstName lastName email')
      .populate('template', 'name category')
      .populate('signatures.signer', 'firstName lastName email');
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found' });

    const canAccess = doc.owner._id.toString() === req.user._id.toString() ||
      doc.sharedWith.some(s => s.user?.toString() === req.user._id.toString()) ||
      doc.signatures.some(s => s.signer?._id?.toString() === req.user._id.toString()) ||
      req.user.role === 'admin';
    if (!canAccess) return res.status(403).json({ success: false, message: 'Access denied' });

    addAuditEvent(doc, 'viewed', req.user, req);
    await doc.save({ validateBeforeSave: false });
    res.json({ success: true, data: { document: doc } });
  } catch (err) { next(err); }
};

exports.updateDocument = async (req, res, next) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found' });
    if (doc.owner.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'Not authorized' });
    if (['completed','declined'].includes(doc.status)) return res.status(400).json({ success: false, message: 'Cannot edit completed/declined document' });

    const { title, content, formData, description } = req.body;
    if (title) doc.title = title;
    if (description) doc.description = description;
    if (content) {
      doc.versions.push({ version: doc.version, fileUrl: doc.fileUrl, createdAt: new Date(), createdBy: req.user._id });
      doc.version += 1;
      doc.content = content;
    }
    if (formData) doc.formData = new Map(Object.entries(formData));

    addAuditEvent(doc, 'edited', req.user, req);
    await doc.save();
    res.json({ success: true, data: { document: doc } });
  } catch (err) { next(err); }
};

exports.exportDocumentPDF = async (req, res, next) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found' });

    const pdfBuffer = await generatePDF(doc.content, { title: doc.title, auditTrail: doc.auditTrail });
    addAuditEvent(doc, 'downloaded', req.user, req);
    await doc.save({ validateBeforeSave: false });

    res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="${doc.title}.pdf"` });
    res.send(pdfBuffer);
  } catch (err) { next(err); }
};

exports.shareDocument = async (req, res, next) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found' });
    if (doc.owner.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'Not authorized' });

    const { email, permission = 'view' } = req.body;
    const shareToken = crypto.randomBytes(32).toString('hex');
    doc.sharedWith.push({ email, permission, sharedAt: new Date(), shareToken });
    addAuditEvent(doc, 'shared', req.user, req, { sharedWith: email, permission });
    await doc.save();

    const shareUrl = `${process.env.FRONTEND_URL}/shared-document/${shareToken}`;
    await sendEmail({ to: email, subject: `${req.user.firstName} shared a document with you`, template: 'documentShare', data: { senderName: req.user.firstName, documentTitle: doc.title, shareUrl, permission } });

    res.json({ success: true, message: 'Document shared successfully', shareUrl });
  } catch (err) { next(err); }
};

exports.deleteDocument = async (req, res, next) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found' });
    if (doc.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') return res.status(403).json({ success: false, message: 'Not authorized' });

    if (doc.filePath) await deleteFromS3(doc.filePath).catch(console.error);
    await doc.deleteOne();
    res.json({ success: true, message: 'Document deleted' });
  } catch (err) { next(err); }
};
