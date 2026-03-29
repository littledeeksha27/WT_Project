import { useState } from "react";
import "../style/Auth.css";

function Register({ setCurrentPage }) {

  const [name,setName] = useState("");
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");

  const handleRegister = async () => {

    // validation
    if(!name || !email || !password){
      alert("Please fill all fields");
      return;
    }

    try{

      const res = await fetch("http://localhost:5000/api/auth/register",{

        method:"POST",

        headers:{
          "Content-Type":"application/json"
        },

        body:JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password
        })

      });

      if(!res.ok){
        throw new Error("Server error");
      }

      const data = await res.json();

      if(data.success){

        alert("Registration successful");

        setCurrentPage("login");

      }else{

        alert(data.message);

      }

    }catch(error){

      console.log("Register error:",error);
      alert("Unable to connect to server");

    }

  };

  return(

    <div className="auth-container">

      <div className="auth-card">

        <h2>Create Account</h2>
        <p className="subtitle">Join the community</p>

        <input
        type="text"
        placeholder="Full Name"
        value={name}
        onChange={(e)=>setName(e.target.value)}
        />

        <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e)=>setEmail(e.target.value)}
        />

        <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e)=>setPassword(e.target.value)}
        />

        <button onClick={handleRegister}>
        Register
        </button>

        <p className="switch">
        Already have an account? 
        <span onClick={()=>setCurrentPage("login")}>
        Login
        </span>
        </p>

      </div>

    </div>

  );

}

export default Register;

