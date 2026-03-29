const express = require("express");
const db = require("../db");
const router = express.Router();

// Get all students except current user
router.get("/", (req, res) => {
  const currentUserId = req.query.currentUserId;

  const query = `
    SELECT id, name, email, course, bio, profileImage, skills
    FROM users
    WHERE id != ?
  `;

  db.query(query, [currentUserId], (err, results) => {
    if (err) {
      console.log("DB ERROR:", err);
      return res.status(500).json({
        success: false,
        message: "Database error",
      });
    }

    // ✅ SAFE JSON PARSE
    const students = results.map((u) => {
      let parsedSkills = [];

      try {
        parsedSkills = u.skills ? JSON.parse(u.skills) : [];
      } catch {
        parsedSkills = [];
      }

      return {
        ...u,
        skills: parsedSkills,
      };
    });

    res.json({ success: true, students });
  });
});

module.exports = router;
