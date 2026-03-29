const bcrypt = require("bcryptjs");
const db = require("../config/db");

// REGISTER USER
exports.registerUser = async (req, res) => {

  const { name, email, password } = req.body;

  try {

    const hashedPassword = await bcrypt.hash(password, 10);

    const sql = "INSERT INTO users (name,email,password) VALUES (?,?,?)";

    db.query(sql, [name, email.trim(), hashedPassword], (err, result) => {

      if (err) {
        console.log(err);
        return res.json({
          success:false,
          message:"Email already exists"
        });
      }

      res.json({
        success:true,
        message:"Registration successful"
      });

    });

  } catch (error) {
    console.log(error);
    res.json({
      success:false,
      message:"Server error"
    });
  }

};


// LOGIN USER
exports.loginUser = (req, res) => {

  const email = req.body.email.trim();
  const password = req.body.password;

  const sql = "SELECT * FROM users WHERE email=?";

  db.query(sql, [email], async (err, result) => {

    if (err) {
      console.log(err);
      return res.json({
        success:false,
        message:"Database error"
      });
    }

    if (result.length === 0) {
      return res.json({
        success:false,
        message:"User not found"
      });
    }

    const user = result[0];

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.json({
        success:false,
        message:"Invalid password"
      });
    }

    res.json({
      success:true,
      user:{
        id:user.id,
        name:user.name,
        email:user.email
      }
    });

  });

};