import express from "express";
import multer from "multer";
import { auth } from "../middleware/auth.js";
const upload = multer({ dest: "uploads/" });
const router = express.Router();
router.post("/", auth, upload.single("file"), async (req, res) => {
const url = `/uploads/${req.file.filename}`;
res.json({ url });
});
export default router;