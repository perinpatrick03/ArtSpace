import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";

import Navbar from "./components/Navbar";

// Member 1 - Authentication
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";

// Member 2 - Artist Management
import ArtistDashboard from "./pages/ArtistDashboard";
import AddArtwork from "./pages/AddArtwork";
import EditArtwork from "./pages/EditArtwork";
import MyArtworks from "./pages/MyArtworks";

import "./App.css";
import "./styles/auth.css";
import "./styles/artwork.css";

function Home() {
  return (
    <main className="page-container">
      <h1>Welcome to ArtSpace</h1>
      <p>Discover and explore amazing artworks.</p>
    </main>
  );
}

function AppRoutes() {
  const { loading } = useAuth();

  if (loading) {
    return <p>Loading...</p>;
  }

  return (
    <>
      <Navbar />

      <Routes>
        {/* Home */}
        <Route path="/" element={<Home />} />

        {/* Member 1 */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/profile" element={<Profile />} />

        {/* Member 2 */}
        <Route path="/artist" element={<ArtistDashboard />} />

        <Route path="/artist/artworks" element={<MyArtworks />} />

        <Route
          path="/artist/artworks/new"
          element={<AddArtwork />}
        />

        <Route
          path="/artist/artworks/:id/edit"
          element={<EditArtwork />}
        />

        <Route path="/explore" element={<Home />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}