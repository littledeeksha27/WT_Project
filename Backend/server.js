const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");
const studentRoutes = require("./routes/studentRoutes");
const db = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

// ---------------- FILE UPLOAD ----------------
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, Date.now() + "_" + file.originalname),
});
const upload = multer({ storage });

app.post("/upload", upload.single("file"), (req, res) => {
  try {
    if (!req.file) throw new Error("No file uploaded");
    res.json({
      success: true,
      fileUrl: `http://localhost:5000/uploads/${req.file.filename}`,
      fileName: req.file.originalname,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "File upload error" });
  }
});
app.use("/uploads", express.static(uploadDir));

// ---------------- SOCKET.IO ----------------
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

const onlineUsers = {};       // { userId: socketId }
const roomMessages = {};      // { roomName: [msgObj, ...] }

io.on("connection", (socket) => {
  console.log("🔥 Socket connected:", socket.id);

  // REGISTER USER
  socket.on("registerUser", (userId) => {
    if (!userId) return;
    onlineUsers[userId] = socket.id;
    socket.userId = userId;
    console.log("✅ User registered:", userId);
    console.log("🟢 Online users:", onlineUsers);
  });

  // ---------------- LIVECHAT ----------------
  socket.on("sendRequest", ({ senderId, receiverId }) => {
    const receiverSocket = onlineUsers[receiverId];
    if (receiverSocket) io.to(receiverSocket).emit("receiveRequest", { senderId });
  });

  socket.on("acceptRequest", ({ senderId, receiverId }) => {
    const senderSocket = onlineUsers[senderId];
    const receiverSocket = onlineUsers[receiverId];

    db.query("SELECT id, name FROM users WHERE id IN (?, ?)", [senderId, receiverId], (err, results) => {
      if (err) return console.log("DB ERROR:", err);

      let senderName = "User";
      let receiverName = "User";
      results.forEach((u) => {
        if (u.id == senderId) senderName = u.name;
        if (u.id == receiverId) receiverName = u.name;
      });

      if (senderSocket) io.to(senderSocket).emit("requestAccepted", { userId: receiverId, name: receiverName });
      if (receiverSocket) io.to(receiverSocket).emit("requestAccepted", { userId: senderId, name: senderName });
    });
  });

  socket.on("sendMessage", ({ senderId, receiverId, message }) => {
    const receiverSocket = onlineUsers[receiverId];
    if (receiverSocket) io.to(receiverSocket).emit("receiveMessage", { senderId, message });
  });

  // ---------------- STUDYROOMS ----------------
  socket.on("joinRoom", (room) => {
    socket.join(room);
    if (!roomMessages[room]) roomMessages[room] = [];
    // Send message history to new joiner
    socket.emit("roomMessageHistory", roomMessages[room]);
  });

  socket.on("leaveRoom", (room) => socket.leave(room));

  // Broadcast text messages
  socket.on("roomMessage", (msg) => {
    if (!roomMessages[msg.room]) roomMessages[msg.room] = [];
    roomMessages[msg.room].push(msg);
    io.in(msg.room).emit("roomMessage", msg); // send to all in room
  });

  // Broadcast file messages
  socket.on("fileMessage", (msg) => {
    if (!roomMessages[msg.room]) roomMessages[msg.room] = [];
    roomMessages[msg.room].push(msg);
    io.in(msg.room).emit("fileMessage", msg);
  });

  // DISCONNECT
  socket.on("disconnect", () => {
    console.log("❌ Socket disconnected:", socket.id);
    for (let uid in onlineUsers) if (onlineUsers[uid] === socket.id) delete onlineUsers[uid];
    console.log("🟢 Online users after disconnect:", onlineUsers);
  });
});

// ---------------- ROUTES ----------------
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes(io));
app.use("/api/students", studentRoutes);

// ---------------- START SERVER ----------------
server.listen(5000, () => console.log("🚀 Server running on port 5000"));
