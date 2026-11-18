import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="site-header">
      <nav className="site-nav">
        <Link className="brand" to="/">ArtSpace</Link>

        <div className="nav-links">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/explore">Explore</NavLink>
          {user && <NavLink to="/profile">Profile</NavLink>}
          {user?.role === "artist" && (
  <NavLink to="/artist">Artist Dashboard</NavLink>
)}
          {!user ? (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/register">Register</NavLink>
            </>
          ) : (
            <>
              <span className="nav-user">Hi, {user.name}</span>
              <button type="button" onClick={handleLogout}>Logout</button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
