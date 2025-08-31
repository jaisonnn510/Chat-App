export default function TypingDots() {
  return (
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
  );
}