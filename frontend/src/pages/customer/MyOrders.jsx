import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { cancelOrder, getMyOrders } from "../../services/orderService";
import { getArtworkImageUrl } from "../../services/galleryService";
import "../../styles/OrdersWishlist.css";

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const location = useLocation();

  const loadOrders = async () => {
    try {
      setError("");
      const data = await getMyOrders();
      setOrders(data.orders || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load your orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadOrders(); }, []);

  const handleCancel = async (id) => {
    try {
      setBusyId(id);
      await cancelOrder(id);
      await loadOrders();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to cancel this order.");
    } finally {
      setBusyId("");
    }
  };

  return (
    <main className="ow-page">
      <header className="ow-header">
        <p className="ow-eyebrow">YOUR ARTSPACE ACTIVITY</p>
        <h1>My Orders</h1>
        <p>Track the requests you have sent to artists.</p>
      </header>
      {location.state?.notice && <p className="ow-alert ow-success">{location.state.notice}</p>}
      {error && <p className="ow-alert ow-error">{error}</p>}
      {loading ? <p className="ow-state">Loading your orders…</p> : !orders.length ? (
        <section className="ow-empty"><span className="ow-empty-icon">✧</span><h2>No orders yet</h2>
          <p>When you request an artwork, its progress will appear here.</p>
          <Link className="ow-primary" to="/explore">Explore artworks</Link>
        </section>
      ) : (
        <section className="ow-order-list">
          {orders.map((order) => (
            <article className="ow-order-card" key={order._id}>
              <img src={getArtworkImageUrl(order.artwork?.imageUrl || order.artworkImageUrl)} alt={order.artworkTitle}
                onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "https://placehold.co/300x250?text=Artwork"; }} />
              <div className="ow-order-info">
                <span className="ow-muted">ORDER #{order._id.slice(-7).toUpperCase()}</span>
                <h2>{order.artwork?.title || order.artworkTitle}</h2>
                <p>Artist: {order.artist?.name || "ArtSpace Artist"}</p>
                <strong>LKR {Number(order.price || 0).toLocaleString("en-LK")}</strong>
                <span className={`ow-status ow-status-${order.status}`}>{order.status}</span>
                {order.customerNote && <p className="ow-note">Your note: {order.customerNote}</p>}
              </div>
              {order.status === "pending" && <button className="ow-text-button" disabled={busyId === order._id}
                onClick={() => handleCancel(order._id)}>{busyId === order._id ? "Cancelling…" : "Cancel request"}</button>}
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
