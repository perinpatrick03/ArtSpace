import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ArtistDashboard() {
  const { user } = useAuth();

  return (
    <main className="page-container">
      <h1>Artist Dashboard</h1>
      <p>Welcome, {user?.name || "Artist"}.</p>
      <p>Manage your artworks from this dashboard.</p>
      <div className="dashboard-actions">
        <Link to="/artist/artworks">My Artworks</Link>
        <Link to="/artist/artworks/new">Add New Artwork</Link>
      </div>
    </main>
  );
}
