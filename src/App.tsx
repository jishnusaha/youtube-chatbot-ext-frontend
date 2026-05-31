import { useState, useEffect } from "react";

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
      console.error("Error:", error);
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

  if (!isOnVideoPage) {
    return (
      <div style={styles.container}>
        <div style={styles.emptyState}>
          <span style={styles.emptyIcon}>▶️</span>
          <p style={styles.emptyText}>Play a YouTube video to start chatting</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <span style={styles.headerTitle}>AI Chatbot</span>
      </div>

      {/* Messages */}
      <div style={styles.messages}>
        {messages.length === 0 && (
          <p style={styles.placeholderText}>Ask anything about this video...</p>
        )}
        {messages.map((msg, index) => (
          <div
            key={index}
            style={msg.role === "user" ? styles.userBubble : styles.aiBubble}
          >
            {msg.text}
          </div>
        ))}

        {isLoading && (
          <div style={styles.aiBubble}>
            <span>...</span>
          </div>
        )}
      </div>

      {/* Input */}
      <div style={styles.inputArea}>
        <input
          style={styles.input}
          placeholder="Type a message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          disabled={isLoading}
        />
        <button
          style={{
            ...styles.sendButton,
            opacity: isLoading ? 0.5 : 1,
            cursor: isLoading ? "not-allowed" : "pointer",
          }}
          onClick={handleSend}
          disabled={isLoading}
        >
          Send
        </button>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: "flex",
    flexDirection: "column",
    height: "100vh",
    backgroundColor: "#0f0f0f",
    color: "#f1f1f1",
    fontFamily: "Roboto, Arial, sans-serif",
  },
  header: {
    padding: "16px",
    borderBottom: "1px solid #272727",
  },
  headerTitle: {
    fontSize: "16px",
    fontWeight: "500",
  },
  messages: {
    flex: 1,
    padding: "16px",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  placeholderText: {
    color: "#aaaaaa",
    fontSize: "14px",
    textAlign: "center",
    marginTop: "40px",
  },
  userBubble: {
    alignSelf: "flex-end",
    backgroundColor: "#272727",
    color: "#f1f1f1",
    padding: "10px 14px",
    borderRadius: "18px 18px 4px 18px",
    maxWidth: "80%",
    fontSize: "14px",
  },
  aiBubble: {
    alignSelf: "flex-start",
    backgroundColor: "#1f1f1f",
    textAlign: "left",
    color: "#f1f1f1",
    padding: "10px 14px",
    borderRadius: "18px 18px 18px 4px",
    maxWidth: "80%",
    fontSize: "14px",
    border: "1px solid #272727",
  },
  inputArea: {
    padding: "12px",
    borderTop: "1px solid #272727",
    display: "flex",
    gap: "8px",
  },
  input: {
    flex: 1,
    backgroundColor: "#272727",
    border: "1px solid #3f3f3f",
    borderRadius: "20px",
    padding: "8px 16px",
    color: "#f1f1f1",
    fontSize: "14px",
    outline: "none",
  },
  sendButton: {
    backgroundColor: "#ff0000",
    color: "#ffffff",
    border: "none",
    borderRadius: "20px",
    padding: "8px 16px",
    fontSize: "14px",
  },
  emptyState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "100vh",
  },
  emptyIcon: {
    fontSize: "48px",
    marginBottom: "16px",
  },
  emptyText: {
    color: "#aaaaaa",
    fontSize: "14px",
    textAlign: "center",
  },
};

export default App;
