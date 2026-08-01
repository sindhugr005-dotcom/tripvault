import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav style={{ background: "#1976d2", padding: "15px" }}>
      <Link to="/" style={{ color: "white", marginRight: "15px" }}>Login</Link>

      <Link to="/register" style={{ color: "white", marginRight: "15px" }}>Register</Link>

      <Link to="/dashboard" style={{ color: "white", marginRight: "15px" }}>Dashboard</Link>

      <Link to="/add-trip" style={{ color: "white", marginRight: "15px" }}>Add Trip</Link>

      <Link to="/edit-trip" style={{ color: "white" }}>Edit Trip</Link>
    </nav>
  );
}

export default Navbar;