import http from "http";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import conversationRoutes from "./routes/conversation.routes.js";
import messageRoutes from "./routes/message.routes.js";
import mediaRoutes from "./routes/media.routes.js";
import { createIO } from "./sockets/io.js";
dotenv.config();
const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json());
app.use(cookieParser());
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/conversations", conversationRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/media", mediaRoutes);
const server = http.createServer(app);
createIO(server);
const PORT = process.env.PORT || 5000;
connectDB(process.env.MONGO_URI)
.then(() => {
server.listen(PORT, () => {
console.log(`textjsn server on ${PORT}`);
});
})
.catch((err) => {
console.error("DB error", err);
process.exit(1);
});