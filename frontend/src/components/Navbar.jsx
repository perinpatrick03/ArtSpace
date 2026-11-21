
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/Navbar.css";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/login");
  };

  return (
    <header className="site-header">
      <nav className="site-nav">
        <Link className="brand" to="/" onClick={closeMenu}>
          ArtSpace
        </Link>

        {/* Mobile hamburger button */}
        <button
          className="nav-toggle"
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>

        {/* Navigation links */}
        <div
          id="primary-navigation"
          className={`nav-links ${menuOpen ? "nav-links-open" : ""}`}
          onClick={(event) => {
            if (event.target.closest("a")) closeMenu();
          }}
        >
          <NavLink to="/">Home</NavLink>
          <NavLink to="/explore">Explore</NavLink>

          {(user?.role === "admin" || user?.role === "artist") && (
            <NavLink to="/profile">Profile</NavLink>
          )}

          {user?.role === "artist" && (
            <NavLink to="/artist" end>Artist Dashboard</NavLink>
          )}

          {user?.role === "customer" && (
            <>
              <NavLink to="/wishlist">Wishlist</NavLink>
              <NavLink to="/my-orders">My Orders</NavLink>
            </>
          )}

          {user?.role === "artist" && (
            <NavLink to="/artist/orders">Artist Orders</NavLink>
          )}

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
