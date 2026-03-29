import { useState, useEffect, useRef } from "react";
import socket from "../socket";

function Conversation({ currentUser, otherUser, onClose }) {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Receive messages
  useEffect(() => {
    socket.on("receiveMessage", ({ senderId, message }) => {
      setMessages((prev) => [...prev, { senderId, message }]);
    });

    return () => socket.off("receiveMessage");
  }, []);

  // Send message
  const sendMessage = () => {
    if (!message.trim()) return;

    socket.emit("sendMessage", {
      senderId: currentUser.id,
      receiverId: otherUser.id,
      message,
    });

    setMessages((prev) => [...prev, { senderId: currentUser.id, message }]);
    setMessage("");
  };

  return (
    <div style={{ padding: "20px", maxWidth: "500px", margin: "auto" }}>
      {/* HEADER */}
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h2>Chat with {otherUser.name}</h2>
        <button onClick={() => onClose?.()}>❌ Close</button>
      </div>

      {/* MESSAGES */}
      <div
        style={{
          marginTop: "20px",
          maxHeight: "400px",
          overflowY: "auto",
          border: "1px solid #ccc",
          padding: "10px",
          borderRadius: "5px",
        }}
      >
        {messages.map((msg, index) => (
          <div key={index} style={{ marginBottom: "10px" }}>
            <b>{msg.senderId === currentUser.id ? "Me" : otherUser.name}:</b>{" "}
            {msg.message}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* INPUT */}
      <div style={{ marginTop: "20px", display: "flex", gap: "10px" }}>
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type a message..."
          style={{ flex: 1, padding: "5px" }}
        />
        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
}

export default Conversation;
