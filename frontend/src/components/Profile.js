import { useRef, useState } from "react";
import "../style/profile.css";

function Profile({ setCurrentPage }) {
  const storedUser = JSON.parse(localStorage.getItem("user"));
  const storedProfile = JSON.parse(localStorage.getItem("profileData"));

  const [user, setUser] = useState(
    storedProfile || {
      name: storedUser?.name || "",
      email: storedUser?.email || "",
      course: "",
      bio: "",
      profileImage: "",
      skills: []
    }
  );

  const [saved, setSaved] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [newSkill, setNewSkill] = useState("");
  const fileInputRef = useRef(null);

  const handleChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const handleImageClick = () => setShowMenu(!showMenu);

  const handleImageUploadClick = () => {
    fileInputRef.current.click();
    setShowMenu(false);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setUser({ ...user, profileImage: reader.result });
      reader.readAsDataURL(file);
    }
  };

  const handleAddSkill = () => {
    if (!newSkill.trim()) return;
    setUser({ ...user, skills: [...(user.skills || []), newSkill] });
    setNewSkill("");
  };

  const handleSave = async () => {
    const currentUser = JSON.parse(localStorage.getItem("user"));

    // ⚠ Required check
    if (!currentUser || !currentUser.id) {
      alert("You must be logged in!");
      return;
    }
    if (!user.name || !user.course) {
      alert("Name and Interested Course are required!");
      return;
    }

    try {
      // Update localStorage
      localStorage.setItem("profileData", JSON.stringify(user));
      localStorage.setItem(
        "user",
        JSON.stringify({ ...currentUser, name: user.name, email: user.email })
      );

      // Send to backend
      const res = await fetch("http://localhost:5000/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: currentUser.id,
          name: user.name,
          domain: user.course,
          profileImage: user.profileImage,
          bio: user.bio,
          skills: user.skills,
          email: user.email
        })
      });

      const data = await res.json();

      if (data.success) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      } else {
        alert("Error saving profile: " + data.message);
      }
    } catch (err) {
      console.log(err);
      alert("Error connecting to server");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    setCurrentPage("login");
  };

  return (
    <div className="profile-page">
      <button className="back-home-btn" onClick={() => setCurrentPage("home")}>
        ← Back to Home
      </button>

      <div className="profile-card">
        <h2>User Profile</h2>

        <div className="profile-pic">
          <img
            src={
              user.profileImage ||
              "https://cdn-icons-png.flaticon.com/512/149/149071.png"
            }
            alt="Profile"
            className="profile-img"
            onClick={handleImageClick}
          />
          <p className="change-text">Click image</p>

          {showMenu && (
            <div className="profile-menu">
              <button onClick={handleImageUploadClick}>Change Photo</button>
            </div>
          )}
        </div>

        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          style={{ display: "none" }}
          onChange={handleImageChange}
        />

        <div className="form-group">
          <label>User Name</label>
          <input
            type="text"
            name="name"
            placeholder="Your name"
            value={user.name}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={user.email}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Interested Course</label>
          <input
            type="text"
            name="course"
            placeholder="Interested course"
            value={user.course}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>About You</label>
          <textarea
            name="bio"
            placeholder="What are you looking for?"
            value={user.bio}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Add New Skill</label>
          <div style={{ display: "flex", gap: "10px" }}>
            <input
              type="text"
              placeholder="Enter skill"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
            />
            <button onClick={handleAddSkill}>Add</button>
          </div>
        </div>

        <div style={{ marginBottom: "10px" }}>
          {user.skills &&
            user.skills.map((skill, index) => (
              <span
                key={index}
                style={{
                  background: "#22c55e",
                  color: "white",
                  padding: "5px 10px",
                  borderRadius: "10px",
                  marginRight: "5px",
                  fontSize: "12px"
                }}
              >
                {skill}
              </span>
            ))}
        </div>

        <button className="save-btn" onClick={handleSave}>
          Save Changes
        </button>

        <button
          className="logout-btn"
          style={{
            marginTop: "10px",
            background: "#ef4444",
            color: "white",
            padding: "10px",
            border: "none",
            borderRadius: "20px",
            cursor: "pointer"
          }}
          onClick={handleLogout}
        >
          Logout
        </button>

        {saved && <p className="success-msg">Profile saved successfully ✅</p>}
      </div>
    </div>
  );
}

export default Profile;


