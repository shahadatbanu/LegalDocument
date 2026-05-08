const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { Message, Conversation } = require('../models/Chat');

router.use(protect);
router.get('/conversations', async (req, res, next) => {
  try {
    const convs = await Conversation.find({ participants: req.user._id })
      .populate('participants', 'firstName lastName avatar')
      .populate('lastMessage').sort({ lastActivity: -1 });
    res.json({ success: true, data: { conversations: convs } });
  } catch (err) { next(err); }
});
router.post('/conversations', async (req, res, next) => {
  try {
    const { participantId, bookingId } = req.body;
    let conv = await Conversation.findOne({ participants: { $all: [req.user._id, participantId] }, type: 'direct' });
    if (!conv) conv = await Conversation.create({ participants: [req.user._id, participantId], booking: bookingId, lastActivity: new Date() });
    res.status(201).json({ success: true, data: { conversation: conv } });
  } catch (err) { next(err); }
});
router.get('/:conversationId/messages', async (req, res, next) => {
  try {
    const msgs = await Message.find({ conversation: req.params.conversationId, isDeleted: false })
      .populate('sender', 'firstName lastName avatar').sort({ createdAt: 1 }).limit(100);
    res.json({ success: true, data: { messages: msgs } });
  } catch (err) { next(err); }
});
router.post('/:conversationId/messages', async (req, res, next) => {
  try {
    const msg = await Message.create({ conversation: req.params.conversationId, sender: req.user._id, content: req.body.content, type: req.body.type || 'text' });
    await Conversation.findByIdAndUpdate(req.params.conversationId, { lastMessage: msg._id, lastActivity: new Date() });
    const populated = await msg.populate('sender', 'firstName lastName avatar');
    res.status(201).json({ success: true, data: { message: populated } });
  } catch (err) { next(err); }
});

module.exports = router;
