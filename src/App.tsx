import { useState, useEffect, useRef } from "react";
import PulseDots from "./components/PulseDot";

type Message = {
  role: "user" | "ai";
  text: string;
};

const API_BASE_URL = "http://127.0.0.1:8000";

function App() {
  const [isOnVideoPage, setIsOnVideoPage] = useState(false);
  const [videoId, setVideoId] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string>("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    inputRef.current?.focus();
  }, [messages]);


  function extractVideoId(url: string) {
    const urlParams = new URLSearchParams(new URL(url).search);
    const id = urlParams.get("v");

    if (id) {
      queueMicrotask(() => {
        setVideoId(id);
        setIsOnVideoPage(true);
      });
    } else {
      queueMicrotask(() => {
        setVideoId(null);
        setIsOnVideoPage(false);
      });
    }
  }

  async function handleSend() {
    if (!input.trim() || isLoading) return;

    const question = input.trim();

    queueMicrotask(() => {
      setMessages((prev) => [...prev, { role: "user", text: question }]);
      setInput("");
      setIsLoading(true);
    });

    try {
      const response = await fetch(`${API_BASE_URL}/ask`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          video_id: videoId,
          question: question,
          session_id: sessionId,
        }),
      });

      if (!response.ok) {
        throw new Error("API request failed");
      }

      const data = await response.json();

      queueMicrotask(() => {
        setMessages((prev) => [...prev, { role: "ai", text: data.answer }]);
        setIsLoading(false);
      });
    } catch (error) {
      queueMicrotask(() => {
        setMessages((prev) => [
          ...prev,
          { role: "ai", text: "Something went wrong. Please try again." },
        ]);
        setIsLoading(false);
      });
    }
  }

  useEffect(() => {
    queueMicrotask(() => {
      setSessionId(crypto.randomUUID());
    });

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const url = tabs[0]?.url || "";
      extractVideoId(url);
    });

    chrome.tabs.onUpdated.addListener((_, changeInfo) => {
      if (changeInfo.url) {
        extractVideoId(changeInfo.url);
        queueMicrotask(() => {
          setSessionId(crypto.randomUUID());
          setMessages([]);
        });
      }
    });
  }, []);

  // --- NOT ON VIDEO PAGE ---
  if (!isOnVideoPage) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-[#0f0f0f]">
        <span className="text-5xl mb-4">▶️</span>
        <p className="text-[#aaaaaa] text-sm text-center">
          Play a YouTube video to start chatting
        </p>
      </div>
    );
  }

  // --- ON VIDEO PAGE ---
  return (
    <div className="flex flex-col h-screen bg-[#0f0f0f] text-[#f1f1f1] font-[Roboto,Arial,sans-serif]">
      {/* Header */}
      <div className="px-4 py-4 border-b border-[#272727]">
        <span className="text-base font-medium">AI Chatbot</span>
      </div>

      {/* Messages */}
      <div className="flex flex-col flex-1 gap-2 p-4 overflow-y-auto">
        {messages.length === 0 && (
          <p className="text-[#aaaaaa] text-sm text-center mt-10">
            Ask anything about this video...
          </p>
        )}

        {messages.map((msg, index) => (
          <div
            key={index}
            className={
              msg.role === "user"
                ? "self-end bg-[#272727] text-[#f1f1f1] px-4 py-2 rounded-[18px_18px_4px_18px] max-w-[80%] text-sm"
                : "self-start bg-[#1f1f1f] text-[#f1f1f1] text-left px-4 py-2 rounded-[18px_18px_18px_4px] max-w-[80%] text-sm border border-[#272727]"
            }
          >
            {msg.text}
          </div>
        ))}

        {/* Loading bubble */}
        {isLoading && <PulseDots />}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="flex gap-2 p-3 border-t border-[#272727]">
        <input
          className="flex-1 bg-[#272727] border border-[#3f3f3f] rounded-full px-4 py-2 text-[#f1f1f1] text-sm outline-none"
          placeholder="Type a message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          disabled={isLoading}
          ref={inputRef}
        />
        <button
          className={`bg-[#ff0000] text-white rounded-full px-4 py-2 text-sm border-none ${
            isLoading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
          }`}
          onClick={handleSend}
          disabled={isLoading}
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default App;
