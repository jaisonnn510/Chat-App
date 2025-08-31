import { useEffect, useState, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api";
import { getUser } from "../auth";
import useSocket from "../hooks/useSocket";
import useStore from "../store";
import MessageBubble from "../components/MessageBubble.jsx";
import TypingDots from "../components/TypingDots.jsx";

export default function ChatView() {
  const { id: conversationId } = useParams();
  const me = getUser();

  const {
    messages,
    setMessages,
    addMessage,
    replaceTempMessage,
    setTyping,
    typing,
    updateMessageRead
  } = useStore();

  const [input, setInput] = useState("");
  const [conversation, setConversation] = useState(null);
  const token = localStorage.getItem("token");
  const bottomRef = useRef(null);

  const handlers = {
    onMessageNew: (msg) => {
      if (String(msg.conversationId) !== String(conversationId)) return;
      if (msg.tempId) replaceTempMessage(conversationId, msg.tempId, msg);
      else addMessage(conversationId, msg);
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    },
    onMessageRead: ({ messageId, userId }) => {
      updateMessageRead(conversationId, messageId, userId);
    },
    onTyping: ({ conversationId: cid, userId, isTyping }) => {
      if (String(cid) === String(conversationId)) setTyping(cid, userId, isTyping);
    }
  };

  const socketRef = useSocket(token, handlers);

  useEffect(() => {
    (async () => {
      const { data } = await api.get("/messages", { params: { conversationId } });
      setMessages(conversationId, data.messages);
      
      // Get conversation details for header
      try {
        const convResponse = await api.get(`/conversations/${conversationId}`);
        setConversation(convResponse.data);
      } catch (error) {
        console.error("Error fetching conversation:", error);
      }
      
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "auto" }), 0);
    })();
  }, [conversationId, setMessages]);

  useEffect(() => {
    socketRef.current?.emit("conversation:join", { conversationId });
  }, [socketRef, conversationId]);

  const onSend = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    const tempId = "tmp_" + Math.random().toString(36).slice(2);

    // Optimistic bubble
    addMessage(conversationId, {
      _id: tempId,
      tempId,
      senderId: me.id,
      text,
      createdAt: new Date().toISOString(),
      readBy: [me.id]
    });

    setInput("");
    socketRef.current?.emit("message:send", { conversationId, text, tempId });
  };

  const onTyping = (is) => {
    socketRef.current?.emit(is ? "typing:start" : "typing:stop", { conversationId });
  };

  const otherTyping =
    Object.keys(typing[conversationId] || {}).filter((uid) => String(uid) !== String(me.id))
      .length > 0;

  const getChatTitle = () => {
    if (!conversation) return "Chat";
    return conversation.isGroup ? (conversation.title || "Group") : "Direct chat";
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Chat Header */}
        <div className="bg-green-600 text-white p-4 flex items-center space-x-3">
          <Link to="/" className="w-10 h-10 bg-green-700 rounded-full flex items-center justify-center text-lg hover:bg-green-800 transition-colors">
            ←
          </Link>
          <div className="w-10 h-10 bg-green-700 rounded-full flex items-center justify-center text-lg">
            {getChatTitle().charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <h2 className="font-medium">{getChatTitle()}</h2>
            <p className="text-sm text-green-100">Online</p>
          </div>
          <div className="flex space-x-2">
            <button className="p-2 hover:bg-green-700 rounded-full transition-colors">📞</button>
            <button className="p-2 hover:bg-green-700 rounded-full transition-colors">📹</button>
            <button className="p-2 hover:bg-green-700 rounded-full transition-colors">⋮</button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 bg-gray-50 scrollbar-hide">
          <div className="space-y-4">
            {(messages[conversationId] || []).map((m) => (
              <MessageBubble key={m._id} msg={m} meId={me.id} />
            ))}
            {otherTyping ? (
              <div className="flex justify-start">
                <div className="bg-white text-gray-800 shadow-sm rounded-lg px-4 py-2 max-w-xs lg:max-w-md">
                  <div className="flex items-center gap-1">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-green-600 rounded-full animate-bounce" />
                      <div
                        className="w-2 h-2 bg-green-600 rounded-full animate-bounce"
                        style={{ animationDelay: "0.1s" }}
                      />
                      <div
                        className="w-2 h-2 bg-green-600 rounded-full animate-bounce"
                        style={{ animationDelay: "0.2s" }}
                      />
                    </div>
                    <span className="text-xs text-gray-500 ml-1">typing…</span>
                  </div>
                </div>
              </div>
            ) : null}
            <div ref={bottomRef} />
          </div>
        </div>

        {/* Message Input */}
        <div className="bg-white p-4 border-t border-gray-200">
          <div className="flex items-center space-x-3">
            <button className="p-2 text-gray-500 hover:text-gray-700 transition-colors">😊</button>
            <button className="p-2 text-gray-500 hover:text-gray-700 transition-colors">📎</button>
            <div className="flex-1 bg-gray-100 rounded-full px-4 py-2 flex items-center">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onFocus={() => onTyping(true)}
                onBlur={() => onTyping(false)}
                onKeyPress={(e) => e.key === 'Enter' && onSend(e)}
                placeholder="Type a message"
                className="flex-1 bg-transparent outline-none text-sm"
              />
            </div>
            <button 
              onClick={onSend}
              className="p-2 bg-green-500 text-white rounded-full hover:bg-green-600 transition-colors"
            >
              ➤
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}