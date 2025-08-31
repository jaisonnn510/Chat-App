import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

export function createIO(httpServer) {
  const io = new Server(httpServer, {
    cors: { origin: process.env.CLIENT_ORIGIN, credentials: true }
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("Missing token"));
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      socket.data.userId = payload.id;
      next();
    } catch {
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.data.userId;
    console.log(`User ${userId} connected`); // Debug log
    
    socket.join(`user:${userId}`);
    
    socket.on("conversation:join", ({ conversationId }) => {
      socket.join(`conv:${conversationId}`);
      console.log(`User ${userId} joined conversation ${conversationId}`); // Debug log
    });
    
    socket.on("typing:start", ({ conversationId }) => {
      socket.to(`conv:${conversationId}`).emit("typing", { userId, conversationId, isTyping: true });
    });
    
    socket.on("typing:stop", ({ conversationId }) => {
      socket.to(`conv:${conversationId}`).emit("typing", { userId, conversationId, isTyping: false });
    });
    
    socket.on("message:send", async ({ conversationId, text = "", mediaUrl = "", tempId }) => {
      if (!conversationId || (!text && !mediaUrl)) return;
      
      try {
        console.log(`User ${userId} sending message to conversation ${conversationId}: "${text}"`); // Debug log
        
        // Create the message
        const msg = await Message.create({
          conversationId, 
          senderId: userId, 
          text, 
          mediaUrl, 
          deliveredTo: [userId], 
          readBy: [userId]
        });
        
        // Update conversation's last message time
        await Conversation.findByIdAndUpdate(conversationId, { lastMessageAt: new Date() });
        
        // Get conversation details to verify participants
        const conversation = await Conversation.findById(conversationId).populate('participants', 'name email');
        console.log(`Message sent to conversation with participants:`, conversation.participants.map(p => ({ id: p._id, name: p.name })));
        
        // Emit to all users in the conversation (including sender for confirmation)
        const messageData = { ...msg.toObject(), tempId };
        io.to(`conv:${conversationId}`).emit("message:new", messageData);
        
        // Also emit to individual user rooms for offline users
        conversation.participants.forEach(participant => {
          if (participant._id.toString() !== userId.toString()) {
            io.to(`user:${participant._id}`).emit("message:new", messageData);
          }
        });
        
        console.log(`Message broadcasted to ${conversation.participants.length} participants`); // Debug log
        
      } catch (error) {
        console.error("Error sending message:", error);
        // Emit error back to sender
        socket.emit("message:error", { error: "Failed to send message", tempId });
      }
    });
    
    socket.on("message:read", async ({ messageId, conversationId }) => {
      try {
        await Message.updateOne({ _id: messageId }, { $addToSet: { readBy: userId } });
        socket.to(`conv:${conversationId}`).emit("message:read", { messageId, userId });
        console.log(`User ${userId} marked message ${messageId} as read`); // Debug log
      } catch (error) {
        console.error("Error marking message as read:", error);
      }
    });
    
    socket.on("disconnect", () => {
      console.log(`User ${userId} disconnected`); // Debug log
    });
  });

  return io;
}