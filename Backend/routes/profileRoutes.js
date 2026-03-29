const express = require("express");
const db = require("../db");

module.exports = (io) => {
  const router = express.Router();

  router.post("/", (req, res) => {
    let { name, email, domain, bio, profileImage, skills } = req.body;

    // ✅ Validate required fields
    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required"
      });
    }

    // ✅ Ensure skills is always array
    if (!Array.isArray(skills)) {
      skills = [];
    }

    const skillsJSON = JSON.stringify(skills);

    const query = `
      INSERT INTO users (name, email, course, bio, profileImage, skills)
      VALUES (?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        name = VALUES(name),
        course = VALUES(course),
        bio = VALUES(bio),
        profileImage = VALUES(profileImage),
        skills = VALUES(skills)
    `;

    db.query(
      query,
      [
        name.trim(),
        email.trim(),
        domain || "",        // mapped to course
        bio || "",
        profileImage || "",
        skillsJSON
      ],
      (err, result) => {
        if (err) {
          console.error("DB ERROR:", err.message);

          // 🔥 Emit DB error to all clients
          if (io) {
            io.emit("dbError", { message: err.message });
          }

          return res.status(500).json({
            success: false,
            message: "Database error",
            error: err.message
          });
        }

        // 🔥 Refresh students list in frontend
        if (io) {
          io.emit("refreshStudents");
        }

        return res.json({
          success: true,
          message: "Profile saved successfully"
        });
      }
    );
  });

  return router;
};
