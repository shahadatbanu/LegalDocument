const { Message, Conversation } = require('../models/Chat');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const onlineUsers = new Map();

exports.initSocket = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error('Authentication error'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (!user) return next(new Error('User not found'));
      socket.user = user;
      next();
    } catch (err) { next(new Error('Authentication error')); }
  });

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.user?.email}`);
    onlineUsers.set(socket.user._id.toString(), socket.id);
    io.emit('user:online', { userId: socket.user._id });

    socket.on('conversation:join', (conversationId) => {
      socket.join(conversationId);
    });

    socket.on('message:send', async (data) => {
      try {
        const { conversationId, content, type = 'text' } = data;
        const message = await Message.create({ conversation: conversationId, sender: socket.user._id, content, type });
        await Conversation.findByIdAndUpdate(conversationId, { lastMessage: message._id, lastActivity: new Date() });
        const populated = await message.populate('sender', 'firstName lastName avatar');
        io.to(conversationId).emit('message:new', populated);
      } catch (err) { socket.emit('error', err.message); }
    });

    socket.on('typing:start', (data) => {
      socket.to(data.conversationId).emit('typing:start', { userId: socket.user._id, name: socket.user.firstName });
    });

    socket.on('typing:stop', (data) => {
      socket.to(data.conversationId).emit('typing:stop', { userId: socket.user._id });
    });

    socket.on('disconnect', () => {
      onlineUsers.delete(socket.user._id.toString());
      io.emit('user:offline', { userId: socket.user._id });
    });
  });
};

exports.getOnlineUsers = () => [...onlineUsers.keys()];
