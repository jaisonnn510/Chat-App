import express from "express";
import { auth } from "../middleware/auth.js";
import Message from "../models/Message.js";
const router = express.Router();
router.get("/", auth, async (req, res) => {
const { conversationId, before, limit = 20 } = req.query;
if (!conversationId) return res.status(400).json({ error: "conversationId required" });
const query = { conversationId };
if (before) query.createdAt = { $lt: new Date(before) };
const msgs = await Message.find(query)
.sort({ createdAt: -1 })
.limit(Number(limit))
.lean();
res.json({ messages: msgs.reverse(), nextCursor: msgs.length ? msgs.createdAt : null });
});
export default router;