// routes/authRoutes.js
const express = require("express");
const router = express.Router();
const db = require("../db"); // your existing db.js

// ------------------ LOGIN ------------------
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.json({ success: false, message: "Enter email and password" });
  }

  // Query MySQL for user
  db.query(
    "SELECT * FROM users WHERE email = ? AND password = ?",
    [email, password],
    (err, results) => {
      if (err) {
        console.error("DB error:", err);
        return res.json({ success: false, message: "Database error" });
      }

      if (results.length > 0) {
        res.json({ success: true, message: "Login successful", user: results[0] });
      } else {
        res.json({ success: false, message: "Invalid credentials" });
      }
    }
  );
});

// ------------------ REGISTER ------------------
router.post("/register", (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.json({ success: false, message: "All fields required" });
  }

  // Check if email already exists
  db.query("SELECT * FROM users WHERE email = ?", [email], (err, results) => {
    if (err) {
      console.error("DB error:", err);
      return res.json({ success: false, message: "Database error" });
    }

    if (results.length > 0) {
      return res.json({ success: false, message: "Email already exists" });
    }

    // Insert new user
    db.query(
      "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
      [name, email, password],
      (err, result) => {
        if (err) {
          console.error("DB error:", err);
          return res.json({ success: false, message: "Database error" });
        }

        res.json({
          success: true,
          message: "Registration successful",
          userId: result.insertId,
          user: { name, email },
        });
      }
    );
  });
});

module.exports = router;


