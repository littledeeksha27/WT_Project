import React, { useState, useEffect, useRef } from "react";
import socket from "../socket";
import "../style/studyroom.css";

function StudyRooms({ setCurrentPage }) {
  const [courses, setCourses] = useState([
    "Data Structures",
    "Operating Systems",
    "Database Management",
    "Cyber Security",
    "Artificial Intelligence",
    "Machine Learning",
    "Web Technologies",
    "Data Science",
    
  ]);
  const [newRoom, setNewRoom] = useState("");
  const [joinedCourse, setJoinedCourse] = useState("");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [file, setFile] = useState(null);

  const currentUser =
    JSON.parse(localStorage.getItem("user")) || { name: "Guest", id: null };

  const messagesEndRef = useRef(null);

  // 🔥 Register user once and listen for incoming messages/files
  useEffect(() => {
    socket.emit("registerUser", currentUser.id);

    socket.on("roomMessage", (msg) => setMessages((prev) => [...prev, msg]));
    socket.on("fileMessage", (msg) => setMessages((prev) => [...prev, msg]));

    return () => {
      socket.off("roomMessage");
      socket.off("fileMessage");
    };
  }, []);

  // 🔥 Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 🔥 Join/Leave Room
  const joinRoom = (room) => {
    setJoinedCourse(room);
    setMessages([]);
    socket.emit("joinRoom", room);
  };

  const leaveRoom = () => {
    socket.emit("leaveRoom", joinedCourse);
    setJoinedCourse("");
    setMessages([]);
  };

  // 🔥 Send text message (no local append, server broadcasts to all including sender)
  const sendMessage = () => {
    if (!input.trim()) return;

    const msgObj = {
      room: joinedCourse,
      sender: currentUser.name,
      message: input,
      isFile: false,
    };

    socket.emit("roomMessage", msgObj); // send to server only
    setInput("");
  };

  // 🔥 Send file (no local append, server broadcasts to all including sender)
  const sendFile = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("http://localhost:5000/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!data.success) return alert("File upload failed");

      const fileMsg = {
        room: joinedCourse,
        sender: currentUser.name,
        fileUrl: data.fileUrl,
        fileName: data.fileName,
        isFile: true,
      };

      socket.emit("fileMessage", fileMsg); // send to server
      setFile(null);
    } catch {
      alert("File upload error");
    }
  };

  // 🔥 Create/Delete Room
  const createRoom = () => {
    if (!newRoom.trim()) return;
    if (!courses.includes(newRoom)) setCourses([...courses, newRoom]);
    setNewRoom("");
  };

  const deleteRoom = (room) => {
    if (window.confirm(`Delete room "${room}"?`)) {
      setCourses((prev) => prev.filter((r) => r !== room));
      if (joinedCourse === room) leaveRoom();
    }
  };

  // 🔥 Render chat interface if joined a room
  if (joinedCourse) {
    return (
      <div className="rooms">
        <div className="chat-header">
          <h2>📚 {joinedCourse}</h2>
          <button onClick={leaveRoom}>❌ Leave</button>
        </div>

        <div className="chat-box">
          {messages.map((msg, i) => (
            <div key={i}>
              <b>{msg.sender}:</b>{" "}
              {msg.isFile ? (
                <a href={msg.fileUrl} target="_blank" rel="noreferrer">
                  📎 {msg.fileName}
                </a>
              ) : (
                msg.message
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <div className="chat-input">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Discuss topic..."
          />
          <button onClick={sendMessage}>Send</button>
        </div>

        <div style={{ marginTop: "10px" }}>
          <input
            type="file"
            onChange={(e) => setFile(e.target.files[0])}
          />
          <button onClick={sendFile}>Upload</button>
        </div>
      </div>
    );
  }

  // 🔥 Default view: room list + create/delete
  return (
    <div className="rooms">
      <h2>📚 Study Rooms</h2>

      <div className="create-room">
        <input
          placeholder="Create new room..."
          value={newRoom}
          onChange={(e) => setNewRoom(e.target.value)}
        />
        <button onClick={createRoom}>Create Room</button>
      </div>

      <div className="room-container">
        {courses.map((room, idx) => (
          <div className="room-card" key={idx}>
            <h3>{room}</h3>
            <div style={{ display: "flex", gap: "5px" }}>
              <button onClick={() => joinRoom(room)}>Join</button>
              <button onClick={() => deleteRoom(room)}>Delete</button>
            </div>
          </div>
        ))}
      </div>

      <button onClick={() => setCurrentPage("home")}>← Back</button>
    </div>
  );
}

export default StudyRooms;

