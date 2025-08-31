import mongoose from "mongoose";
const { Schema } = mongoose;
const conversationSchema = new Schema({
participants: [{ type: Schema.Types.ObjectId, ref: "User", index: true }],
isGroup: { type: Boolean, default: false },
title: { type: String, default: "" },
lastMessageAt: { type: Date, default: Date.now }
}, { timestamps: true });
export default mongoose.model("Conversation", conversationSchema);