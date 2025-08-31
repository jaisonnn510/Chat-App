export default function ChatItem({ convo, active, onClick }) {
  const title = convo.isGroup ? (convo.title || "Group") : "Direct chat";
  const last = convo.lastMessage?.text || (convo.lastMessage?.mediaUrl ? "📷 Media" : "");
  const time = convo.lastMessage?.createdAt ? 
    new Date(convo.lastMessage.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
  
  return (
    <div 
      onClick={onClick} 
      className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors duration-200 ${
        active ? 'bg-green-50' : ''
      }`}
    >
      <div className="flex items-center space-x-3">
        {/* Profile Picture */}
        <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center text-xl">
          {convo.isGroup ? "👥" : title.charAt(0).toUpperCase()}
        </div>
        
        {/* Chat Info */}
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-center">
            <h3 className="font-medium text-gray-900 truncate">{title}</h3>
            {time && (
              <span className="text-xs text-gray-500 ml-2 flex-shrink-0">{time}</span>
            )}
          </div>
          <div className="flex justify-between items-center mt-1">
            <p className="text-sm text-gray-600 truncate">{last}</p>
            {convo.unreadCount ? (
              <span className="bg-green-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] text-center">
                {convo.unreadCount > 99 ? "99+" : convo.unreadCount}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}