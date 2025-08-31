export default function MessageBubble({ msg, meId, senderName }) {
  const mine = String(msg.senderId) === String(meId);

  return (
    <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
        mine 
          ? 'bg-green-500 text-white' 
          : 'bg-white text-gray-800 shadow-sm'
      }`}>
        {!mine && senderName ? (
          <div className="text-xs font-medium text-green-600 mb-1">{senderName}</div>
        ) : null}
        
        {msg.text ? (
          <p className="text-sm">{msg.text}</p>
        ) : null}

        {msg.mediaUrl ? (
          <img src={msg.mediaUrl} className="mt-2 max-h-64 rounded-lg object-cover" />
        ) : null}

        <div className={`text-xs mt-1 ${
          mine ? 'text-green-100' : 'text-gray-500'
        }`}>
          {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          {mine && (
            <span className="ml-1">
              {msg.readBy && msg.readBy.length > 1 ? "✓✓" : "✓"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}