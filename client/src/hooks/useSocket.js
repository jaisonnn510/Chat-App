import { useEffect, useRef } from "react";
import { io } from "socket.io-client";

export default function useSocket(token, handlers) {
const ref = useRef(null);
useEffect(() => {
if (!token) return;
const socket = io("http://localhost:5000", { auth: { token } });
ref.current = socket;
if (handlers?.onMessageNew) socket.on("message:new", handlers.onMessageNew);
if (handlers?.onMessageRead) socket.on("message:read", handlers.onMessageRead);
if (handlers?.onTyping) socket.on("typing", handlers.onTyping);

return () => socket.disconnect();
}, [token]);

return ref;
}