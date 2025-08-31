import express from "express";
import { auth } from "../middleware/auth.js";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
const router = express.Router();

router.get("/", auth, async (req, res) => {
  try {
    const userId = req.user.id;
    console.log("Fetching conversations for user:", userId); // Debug log
    
    // Find all conversations where user is a participant
    const convos = await Conversation.find({ participants: userId })
      .sort({ lastMessageAt: -1 })
      .lean();
    
    console.log("Found conversations:", convos.length); // Debug log
    
    if (convos.length === 0) {
      return res.json([]);
    }
    
    const convoIds = convos.map(c => c._id);
    
    // Get last messages for each conversation
    const lastMsgs = await Message.aggregate([
      { $match: { conversationId: { $in: convoIds } } },
      { $sort: { createdAt: -1 } },
      { $group: { _id: "$conversationId", last: { $first: "$$ROOT" } } }
    ]);
    
    // Get unread message counts
    const unreadCounts = await Message.aggregate([
      { $match: { conversationId: { $in: convoIds }, readBy: { $ne: userId } } },
      { $group: { _id: "$conversationId", count: { $sum: 1 } } }
    ]);
    
    const mapLast = Object.fromEntries(lastMsgs.map(m => [m._id.toString(), m.last]));
    const mapUnread = Object.fromEntries(unreadCounts.map(u => [u._id.toString(), u.count]));
    
    const data = convos.map(c => ({
      ...c,
      lastMessage: mapLast[c._id.toString()] || null,
      unreadCount: mapUnread[c._id.toString()] || 0
    }));
    
    console.log("Returning conversations:", data.length); // Debug log
    console.log("Conversation details:", data.map(c => ({
      id: c._id,
      participants: c.participants,
      lastMessage: c.lastMessage?.text || "No message",
      unreadCount: c.unreadCount
    })));
    
    res.json(data);
  } catch (error) {
    console.error("Error fetching conversations:", error);
    res.status(500).json({ error: "Failed to fetch conversations" });
  }
});

router.post("/", auth, async (req, res) => {
  try {
    const { participantIds, isGroup = false, title = "" } = req.body || {};
    
    if (!Array.isArray(participantIds) || participantIds.length < 1) {
      return res.status(400).json({ error: "participantIds required" });
    }
    
    const participants = Array.from(new Set([req.user.id, ...participantIds]));
    console.log("Creating conversation with participants:", participants); // Debug log
    
    // Check if conversation already exists (more flexible matching)
    let convo = await Conversation.findOne({ 
      participants: { $all: participants }, 
      isGroup,
      $expr: { $eq: [{ $size: "$participants" }, participants.length] }
    });
    
    if (!convo) {
      convo = await Conversation.create({ 
        participants, 
        isGroup, 
        title, 
        lastMessageAt: new Date() 
      });
      console.log("Created new conversation:", convo._id); // Debug log
    } else {
      console.log("Found existing conversation:", convo._id); // Debug log
    }
    
    // Populate participant details for better debugging
    const populatedConvo = await Conversation.findById(convo._id)
      .populate('participants', 'name email')
      .lean();
    
    console.log("Final conversation:", {
      id: populatedConvo._id,
      participants: populatedConvo.participants.map(p => ({ id: p._id, name: p.name, email: p.email })),
      isGroup: populatedConvo.isGroup
    });
    
    res.status(201).json(populatedConvo);
  } catch (error) {
    console.error("Error creating conversation:", error);
    res.status(500).json({ error: "Failed to create conversation" });
  }
});

// Debug endpoint to see all conversations
router.get("/debug", auth, async (req, res) => {
  try {
    const allConversations = await Conversation.find({}).populate('participants', 'name email');
    console.log("Debug - All conversations in system:", allConversations.length);
    res.json(allConversations);
  } catch (error) {
    console.error("Debug endpoint error:", error);
    res.status(500).json({ error: "Failed to fetch debug info" });
  }
});

export default router;