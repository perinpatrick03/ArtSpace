import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";

// Common Components
import Navbar from "./components/Navbar";

// Member 1 - Authentication
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";

// Member 2 - Artwork Management
import ArtistDashboard from "./pages/ArtistDashboard";
import AddArtwork from "./pages/AddArtwork";
import EditArtwork from "./pages/EditArtwork";
import MyArtworks from "./pages/MyArtworks";

// Member 3 - Gallery
import Home from "./pages/Home";
import Explore from "./pages/Explore";
import ArtworkDetails from "./pages/ArtworkDetails";

// Member 4 - Customer Orders and Wishlist
import Wishlist from "./pages/customer/Wishlist";
import OrderForm from "./pages/customer/OrderForm";
import MyOrders from "./pages/customer/MyOrders";
import ArtistOrders from "./pages/artist/ArtistOrders";

// CSS
import "./App.css";
import "./styles/auth.css";
import "./styles/artwork.css";
import "./styles/Gallery.css";

function AppRoutes() {
  const { loading } = useAuth();

  if (loading) {
    return <p>Loading...</p>;
  }

  return (
    <>
      <Navbar />

      <Routes>
        {/* Member 3 - Home and Gallery */}
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/artwork/:id" element={<ArtworkDetails />} />

        {/* Member 1 - Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/profile" element={<Profile />} />

        {/* Member 2 - Artist Artwork Management */}
        <Route path="/artist" element={<ArtistDashboard />} />
        <Route path="/artist/artworks" element={<MyArtworks />} />
        <Route path="/artist/artworks/new" element={<AddArtwork />} />
        <Route
          path="/artist/artworks/:id/edit"
          element={<EditArtwork />}
        />

        {/* Member 4 - Customer Orders and Wishlist */}
        <Route path="/wishlist" element={<Wishlist />} />

        <Route path="/orders/new/:artworkId" element={<OrderForm />} />

        <Route path="/my-orders" element={<MyOrders />} />

        <Route path="/artist/orders" element={<ArtistOrders />} />

        {/* Invalid Routes */}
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