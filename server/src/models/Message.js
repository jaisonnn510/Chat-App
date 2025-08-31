import mongoose from "mongoose";
const { Schema } = mongoose;
const messageSchema = new Schema({
conversationId: { type: Schema.Types.ObjectId, ref: "Conversation", required: true, index: true },
senderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
text: { type: String, default: "" },
mediaUrl: { type: String, default: "" },
deliveredTo: [{ type: Schema.Types.ObjectId, ref: "User" }],
readBy: [{ type: Schema.Types.ObjectId, ref: "User" }]
}, { timestamps: true });
messageSchema.index({ conversationId: 1, createdAt: -1 });
export default mongoose.model("Message", messageSchema);