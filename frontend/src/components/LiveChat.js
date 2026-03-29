import { useState, useEffect } from "react";
import socket from "../socket";
import Conversation from "./Conversation";
import "../style/livechat.css";

function LiveChat({ setCurrentPage }) {
  const [students, setStudents] = useState([]);
  const [requests, setRequests] = useState([]);
  const [acceptedUser, setAcceptedUser] = useState(null);

  const currentUser = JSON.parse(localStorage.getItem("user"));

  const fetchStudents = async () => {
    try {
      const res = await fetch(
        `http://localhost:5000/api/students?currentUserId=${currentUser.id}`
      );
      const data = await res.json();
      if (data.success) setStudents(data.students);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    if (!currentUser) return;

    fetchStudents();

    socket.emit("registerUser", currentUser.id);

    socket.on("receiveRequest", ({ senderId, name }) => {
      setRequests((prev) => [...prev, { id: senderId, name: name || "User" }]);
    });

    socket.on("requestAccepted", ({ userId, name }) => {
      setAcceptedUser({ id: userId, name: name || "User" });
      setRequests((prev) => prev.filter((r) => r.id !== userId));
    });

    return () => {
      socket.off("receiveRequest");
      socket.off("requestAccepted");
    };
  }, []);

  const handleConnect = (student) => {
    socket.emit("sendRequest", {
      senderId: currentUser.id,
      receiverId: student.id,
    });
  };

  const acceptRequest = (senderId) => {
    socket.emit("acceptRequest", {
      senderId,
      receiverId: currentUser.id,
    });

    setAcceptedUser({ id: senderId, name: "User" });
    setRequests((prev) => prev.filter((r) => r.id !== senderId));
  };

  // Show conversation if a user is accepted
  if (acceptedUser) {
    return (
      <Conversation
        currentUser={currentUser}
        otherUser={acceptedUser}
        onClose={() => setAcceptedUser(null)} // back to live chat page
      />
    );
  }

  // Main LiveChat page (students + requests)
  return (
    <div className="livechat-page">
      {/* 🔙 BACK BUTTON */}
      <button
        className="back-home-btn"
        onClick={() => setCurrentPage("home")}
      >
        ⬅ Back to Home
      </button>

      <h1>Students</h1>

      {requests.length > 0 && <h2>Connection Requests</h2>}
      {requests.map((user) => (
        <div key={user.id} className="request-card">
          <p>{user.name} wants to connect</p>
          <button onClick={() => acceptRequest(user.id)}>Accept</button>
        </div>
      ))}

      <div className="students-grid">
        {students.length === 0 ? (
          <p>No students found</p>
        ) : (
          students.map((student) => (
            <div key={student.id} className="student-card">
              <img
                src={
                  student.profileImage ||
                  "https://cdn-icons-png.flaticon.com/512/149/149071.png"
                }
                alt={student.name}
              />
              <h3>{student.name}</h3>
              <p>{student.course || "No course"}</p>
              <button
                className="connect-btn"
                onClick={() => handleConnect(student)}
              >
                Connect
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default LiveChat;
