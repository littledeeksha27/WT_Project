const db = require("../db");

exports.getStudents = async (req, res) => {

  try {
	const [students] = await db.query(
  "SELECT user_id AS id, name, course AS domain FROM profiles"
);
    

    res.json({
      success: true,
      students
    });

  } catch (err) {

    console.log("DATABASE ERROR:", err);   // ⭐ important
    res.json({
      success: false,
      message: "Database error"
    });

  }

};
