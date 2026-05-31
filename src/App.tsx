import React, { useState, useEffect } from "react";

export default function App() {
  const [isOnVideoPage, setIsOnVideoPage] = useState(false);

  useEffect(() => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const url = tabs[0]?.url || "";
      setIsOnVideoPage(url.includes("youtube.com/watch"));
    });

    chrome.tabs.onUpdated.addListener((_, changeInfo) => {
      if (changeInfo.url) {
        setIsOnVideoPage(changeInfo.url.includes("youtube.com/watch"));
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
      <div style={styles.header}>
        <span style={styles.headerTitle}>AI Chatbot</span>
      </div>
      <div style={styles.messages}>
        <p style={styles.placeholderText}>Ask anything about this video...</p>
      </div>
      <div style={styles.inputArea}>
        <input style={styles.input} placeholder="Type a message..." />
        <button style={styles.sendButton}>Send</button>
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
  },
  placeholderText: {
    color: "#aaaaaa",
    fontSize: "14px",
    textAlign: "center",
    marginTop: "40px",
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
    cursor: "pointer",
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
