import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="logo-icon">♻</span>
        <span className="brand-name">SmartWaste</span>
      </div>

      <div className="navbar-links">
        {user ? (
          <>
            {user.role === "user" && (
              <Link to="/user" className="nav-link">Dashboard</Link>
            )}
            {user.role === "authority" && (
              <Link to="/admin" className="nav-link">Authority Panel</Link>
            )}
            <div className="nav-user">
              <span className="nav-role">{user.role === "authority" ? "Authority" : "User"}</span>
              <span className="nav-name">👤 {user.name}</span>
            </div>
            <button className="nav-logout" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-link">Login</Link>
            <Link to="/signup" className="nav-link-btn">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
}