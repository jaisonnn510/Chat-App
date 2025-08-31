import { useEffect, useState } from "react";
import api from "../api";
import useStore from "../store";
import ChatItem from "../components/ChatItem.jsx";
import { Link, useNavigate } from "react-router-dom";
import { getUser } from "../auth";
import useSocket from "../hooks/useSocket";

export default function Chats() {
  const navigate = useNavigate();
  const currentUser = getUser(); // Get current logged-in user
  const { conversations, setConversations, activeConversationId, setActiveConversation } = useStore();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [showAllUsers, setShowAllUsers] = useState(false);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  // Socket connection for real-time updates
  const token = localStorage.getItem("token");
  const socketRef = useSocket(token, {
    onMessageNew: async (msg) => {
      console.log("New message received:", msg); // Debug log
      // Refresh conversations to show the new message
      try {
        const { data } = await api.get("/conversations");
        console.log("Refreshing conversations after new message:", data.length);
        setConversations(data);
      } catch (error) {
        console.error("Error refreshing conversations:", error);
      }
    }
  });

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/conversations");
        console.log("Fetched conversations:", data); // Debug log
        setConversations(data);
      } catch (error) {
        console.error("Error fetching conversations:", error);
      }
    })();
  }, [setConversations]);

  const search = async () => {
    if (!query.trim()) { setResults([]); return; }
    try {
      const { data } = await api.get("/users/search", { params: { q: query } });
      // Filter out current user from search results
      const filteredResults = data.filter(user => user._id !== currentUser.id);
      setResults(filteredResults);
    } catch (error) {
      console.error("Error searching users:", error);
    }
  };

  const fetchAllUsers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/users/all");
      // Filter out current user from all users list
      const filteredUsers = data.filter(user => user._id !== currentUser.id);
      setAllUsers(filteredUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  const startChat = async (userId) => {
    try {
      console.log("Starting chat with user:", userId); // Debug log
      const { data } = await api.post("/conversations", { participantIds: [userId], isGroup: false });
      console.log("Chat created/retrieved:", data); // Debug log
      
      // Refresh conversations list
      const list = await api.get("/conversations");
      console.log("Updated conversations list:", list.data.length); // Debug log
      setConversations(list.data);
      setActiveConversation(data._id);
      navigate(`/chat/${data._id}`);
    } catch (error) {
      console.error("Error starting chat:", error);
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-1/3 bg-white border-r border-gray-200 flex flex-col">
        {/* Header */}
        <div className="bg-green-600 text-white p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-700 rounded-full flex items-center justify-center text-lg">
              👤
            </div>
            <span className="font-medium">textjsn</span>
          </div>
          <div className="flex space-x-2">
            <Link 
              to="/login" 
              onClick={() => { localStorage.clear(); }}
              className="p-2 hover:bg-green-700 rounded-full transition-colors"
            >
              🚪
            </Link>
            <button className="p-2 hover:bg-green-700 rounded-full">⋮</button>
          </div>
        </div>

        {/* Search */}
        <div className="p-3 bg-gray-50">
          <div className="bg-white rounded-lg px-4 py-2 flex items-center space-x-2">
            <span className="text-gray-400">🔍</span>
            <input 
              type="text" 
              placeholder="Search or start new chat"
              className="flex-1 outline-none text-sm"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
            <button 
              className="px-3 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700 transition-colors" 
              onClick={search}
            >
              Search
            </button>
          </div>
          
          {/* Search Results */}
          {!showAllUsers && results.length > 0 && (
            <div className="mt-2">
              <div className="text-xs text-gray-500 mb-2 font-medium">Search Results:</div>
              {results.map(u => (
                <div key={u._id} className="flex justify-between items-center p-2 bg-white rounded-lg mb-1 border border-gray-100">
                  <div className="text-gray-900">
                    {u.name} <span className="text-xs text-gray-500">({u.email})</span>
                  </div>
                  <button 
                    className="px-2 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition-colors text-xs" 
                    onClick={() => startChat(u._id)}
                  >
                    Start chat
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* All Users Toggle */}
          <div className="mt-2">
            <button 
              className={`w-full px-3 py-2 rounded-lg text-sm transition-colors ${
                showAllUsers 
                  ? 'bg-green-600 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
              }`}
              onClick={() => {
                setShowAllUsers(!showAllUsers);
                if (!showAllUsers && allUsers.length === 0) {
                  fetchAllUsers();
                }
              }}
            >
              {showAllUsers ? 'Hide All Users' : 'Show All Users'}
            </button>
            
            {/* Debug button */}
            <button 
              className="w-full px-3 py-2 rounded-lg text-sm transition-colors bg-blue-600 text-white hover:bg-blue-700 mt-2"
              onClick={async () => {
                try {
                  const { data } = await api.get("/conversations/debug");
                  console.log("Debug - All conversations:", data);
                  alert(`Found ${data.length} total conversations. Check console for details.`);
                } catch (error) {
                  console.error("Debug error:", error);
                  alert("Debug failed. Check console for details.");
                }
              }}
            >
              🐛 Debug Conversations
            </button>
          </div>

          {/* All Users List */}
          {showAllUsers && (
            <div className="mt-2">
              <div className="text-xs text-gray-500 mb-2 font-medium">All Users in System:</div>
              {loading ? (
                <div className="text-center py-4">
                  <div className="w-6 h-6 border-2 border-green-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                </div>
              ) : (
                <div className="max-h-40 overflow-y-auto">
                  {allUsers.map(u => (
                    <div key={u._id} className="flex justify-between items-center p-2 bg-white rounded-lg mb-1 border border-gray-100">
                      <div className="text-gray-900">
                        <div className="font-medium">{u.name}</div>
                        <div className="text-xs text-gray-500">{u.email}</div>
                      </div>
                      <button 
                        className="px-2 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition-colors text-xs" 
                        onClick={() => startChat(u._id)}
                      >
                        Chat
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto scrollbar-hide">
          {/* Refresh Button */}
          <div className="p-2 border-b border-gray-100">
            <button 
              className="w-full px-3 py-2 rounded-lg text-sm transition-colors bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200"
              onClick={async () => {
                try {
                  const { data } = await api.get("/conversations");
                  console.log("Manually refreshed conversations:", data.length);
                  setConversations(data);
                } catch (error) {
                  console.error("Error refreshing conversations:", error);
                }
              }}
            >
              🔄 Refresh Conversations
            </button>
          </div>
          
          {conversations.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              <div className="text-2xl mb-2">💬</div>
              <div className="text-sm">No conversations yet</div>
              <div className="text-xs">Start a chat with someone!</div>
            </div>
          ) : (
            conversations.map(c => (
              <ChatItem 
                key={c._id} 
                convo={c} 
                active={c._id === activeConversationId} 
                onClick={() => setActiveConversation(c._id)} 
              />
            ))
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {activeConversationId ? (
          <div className="flex-1 flex items-center justify-center">
            <button 
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2" 
              onClick={() => navigate(`/chat/${activeConversationId}`)}
            >
              💬 Open chat
            </button>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center text-gray-500">
              <div className="text-6xl mb-4">💬</div>
              <div className="text-xl mb-2">Welcome to textjsn</div>
              <div className="text-sm">Select or start a chat to begin messaging</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}