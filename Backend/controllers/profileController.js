const db = require("../db"); // mysql2 connection

// Save profile
exports.saveProfile = async (req, res) => {
  try {
    const { user_id, name, domain } = req.body;

    if(!user_id || !name || !domain){
      return res.json({ success:false, message:"Missing fields" });
    }

    // Insert into profiles
    await db.query(
      "INSERT INTO profiles (user_id, name, domain) VALUES (?, ?, ?)",
      [user_id, name, domain]
    );

    res.json({ success: true, message: "Profile saved successfully" });

  } catch(err) {
    console.log("DB ERROR:", err);
    res.json({ success: false, message:"Database error" });
  }
};

// Get all profiles
exports.getProfiles = async (req, res) => {
  try {
    const [profiles] = await db.query(
      "SELECT user_id AS id, name, domain FROM profiles"
    );
    res.json({ success:true, students: profiles });
  } catch(err){
    console.log("DB ERROR:", err);
    res.json({ success:false, message:"Database error" });
  }
};
