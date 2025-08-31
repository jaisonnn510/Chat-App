import express from "express";
import { auth } from "../middleware/auth.js";
import User from "../models/User.js";
const router = express.Router();

router.get("/me", auth, async (req, res) => {
  const me = await User.findById(req.user.id).select("_id name email avatarUrl");
  res.json(me);
});

router.get("/search", auth, async (req, res) => {
  const q = (req.query.q || "").toString().trim();
  if (!q) return res.json([]);
  const users = await User.find({ name: new RegExp(q, "i") }).select("_id name email avatarUrl").limit(10);
  res.json(users);
});

// New endpoint to get all users (useful for admin/overview)
router.get("/all", auth, async (req, res) => {
  try {
    const users = await User.find({}).select("_id name email avatarUrl createdAt").sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

export default router;