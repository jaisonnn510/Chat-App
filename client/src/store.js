import { create } from "zustand";

const useStore = create((set, get) => ({
conversations: [],
activeConversationId: null,
messages: {}, // { [conversationId]: [msg] }
typing: {}, // { [conversationId]: { [userId]: true } }

setConversations: (convos) => set({ conversations: convos }),
setActiveConversation: (id) => set({ activeConversationId: id }),

addMessage: (cid, msg) => {
const m = get().messages[cid] || [];
if (msg._id && m.some((x) => String(x._id) === String(msg._id))) return;
if (msg.tempId && m.some((x) => x.tempId === msg.tempId)) return;
set({ messages: { ...get().messages, [cid]: [...m, msg] } });
},

replaceTempMessage: (cid, tempId, realMsg) => {
const m = get().messages[cid] || [];
const idx = m.findIndex((x) => x.tempId === tempId);
if (idx !== -1) {
const next = m.slice();
next[idx] = realMsg;
set({ messages: { ...get().messages, [cid]: next } });
} else {
get().addMessage(cid, realMsg);
}
},

setMessages: (cid, msgs) => set({ messages: { ...get().messages, [cid]: msgs } }),

setTyping: (cid, userId, isTyping) => {
const t = get().typing[cid] || {};
if (isTyping) t[userId] = true; else delete t[userId];
set({ typing: { ...get().typing, [cid]: { ...t } } });
},

updateMessageRead: (cid, messageId, userId) => {
const updated = (get().messages[cid] || []).map((x) =>
String(x._id) === String(messageId)
? { ...x, readBy: Array.from(new Set([...(x.readBy || []), userId])) }
: x
);
set({ messages: { ...get().messages, [cid]: updated } });
}
}));

export default useStore;