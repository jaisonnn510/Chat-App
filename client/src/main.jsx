import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Login from "./pages/Login.jsx";
import Chats from "./pages/Chats.jsx";
import ChatView from "./pages/ChatView.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
<BrowserRouter>
<Routes>
<Route path="/login" element={<Login/>}/>
<Route path="/" element={<ProtectedRoute><Chats/></ProtectedRoute>} />
<Route path="/chat/:id" element={<ProtectedRoute><ChatView/></ProtectedRoute>} />
</Routes>
</BrowserRouter>
);