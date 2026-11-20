import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/Navbar.css";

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

         {(user?.role === "admin" || user?.role === "artist") && (
          <NavLink to="/profile">Profile</NavLink>
        )}
          {/* Member 2 - Artist Dashboard */}
          {user?.role === "artist" && (
            <NavLink to="/artist">Artist Dashboard</NavLink>
          )}

          {/* Member 4 - Customer Features */}
          {user?.role === "customer" && (
            <>
              <NavLink to="/wishlist">Wishlist</NavLink>
              <NavLink to="/my-orders">My Orders</NavLink>
            </>
          )}

          {/* Member 4 - Artist Orders */}
          {user?.role === "artist" && (
            <NavLink to="/artist/orders">Artist Orders</NavLink>
          )}

          {/* Member 5 - Admin Dashboard */}
          {user?.role === "admin" && (
            <NavLink to="/admin">Admin Dashboard</NavLink>
          )}

          {!user ? (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/register">Register</NavLink>
            </>
          ) : (
            <>
              <span className="nav-user">Hi, {user.name}</span>
              <button type="button" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}