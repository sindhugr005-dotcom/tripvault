import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post(`${API_URL}/api/auth/register`, {
        name,
        email,
        password,
      });

      alert("Registration Successful! Please log in.");
      console.log(res.data);

      setName("");
      setEmail("");
      setPassword("");
      navigate("/");
    } catch (err) {
      const message = err?.response?.data?.message || "Registration Failed!";
      alert(message);
      console.log(err);
    }
  };

  return (
    <div className="page-shell">
      <h2 className="page-title">Register</h2>
      <p className="page-subtitle">Create your account to start tracking your trips.</p>

      <form onSubmit={handleRegister}>
        <input type="text" placeholder="Enter Name" value={name} onChange={(e) => setName(e.target.value)} required />
        <input type="email" placeholder="Enter Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" placeholder="Enter Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit">Register</button>
      </form>
    </div>
  );
}

export default Register;