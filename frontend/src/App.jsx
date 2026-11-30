import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";
import { useLayoutEffect } from "react";
//constant
import ARTWORK_CATEGORIES from "./constants/artworkCategories";
// Common Components
import Navbar from "./components/Navbar";

// Remove focus from previously clicked elements after navigation
function RouteFocusReset() {
  const location = useLocation();

  useLayoutEffect(() => {
    const activeElement = document.activeElement;

    if (
      activeElement &&
      activeElement !== document.body &&
      typeof activeElement.blur === "function"
    ) {
      activeElement.blur();
    }
  }, [location.pathname, location.search]);

  return null;
}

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

// Member 5 - Admin Management
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageUsers from "./pages/admin/ManageUsers";
import ManageArtworks from "./pages/admin/ManageArtworks";

// CSS
import "./App.css";
import "./styles/auth.css";
import "./styles/artwork.css";
import "./styles/Gallery.css";
import "./styles/Admin.css";
import "./styles/responsive.css";


function AppRoutes() {
  const { loading } = useAuth();

  if (loading) {
    return <p>Loading...</p>;
  }

  return (
    <>
      {/* Remove previous click focus after route navigation */}
      <RouteFocusReset />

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

        {/* Member 5 - Admin Dashboard and Management */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/users" element={<ManageUsers />} />
        <Route path="/admin/artworks" element={<ManageArtworks />} />

        {/* Invalid Routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}


function AdminRoute({ children }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return children;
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