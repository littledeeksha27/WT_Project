import { useState } from "react";
import "../style/Auth.css";

function Login({ setCurrentPage, setCurrentUser }) {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {

    // validation
    if (!email || !password) {
      alert("Please enter email and password");
      return;
    }

    try {

      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: email.trim(),
          password: password
        })
      });

      // check server response
      if (!res.ok) {
        throw new Error("Server response error");
      }

      const data = await res.json();

      if (data.success) {

        // store user in state
        setCurrentUser(data.user);

        // save user in local storage
        localStorage.setItem("user", JSON.stringify(data.user));

        // redirect to home page
        setCurrentPage("home");

      } else {
        alert(data.message || "Login failed");
      }

    } catch (error) {
      console.error("Login error:", error);
      alert("Unable to connect to server");
    }

  };

  return (

    <div className="auth-container">

      <div className="auth-card">

        <h2>Welcome Back</h2>
        <p className="subtitle">Login to your account</p>

        <input
          type="email"
          placeholder="Enter Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Enter Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button onClick={handleLogin}>
          Login
        </button>

        <p className="switch">
          Don't have an account?
          <span onClick={() => setCurrentPage("register")}>
            Register
          </span>
        </p>

      </div>

    </div>

  );

}

export default Login;

