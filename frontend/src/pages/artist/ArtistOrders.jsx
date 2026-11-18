import { useEffect, useState } from "react";
import { getArtistOrders, updateOrderStatus } from "../../services/orderService";
import { getArtworkImageUrl } from "../../services/galleryService";
import "../../styles/OrdersWishlist.css";

export default function ArtistOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const loadOrders = async () => {
    try {
      setError("");
      const data = await getArtistOrders();
      setOrders(data.orders || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load incoming orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadOrders(); }, []);

  const changeStatus = async (id, status) => {
    try {
      setBusyId(id);
      await updateOrderStatus(id, status);
      await loadOrders();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update order status.");
    } finally {
      setBusyId("");
    }
  };

  return (
    <main className="ow-page">
      <header className="ow-header">
        <p className="ow-eyebrow">ARTIST WORKSPACE</p>
        <h1>Incoming Orders</h1>
        <p>Review customer requests for your artworks.</p>
      </header>
      {error && <p className="ow-alert ow-error">{error}</p>}
      {loading ? <p className="ow-state">Loading incoming orders…</p> : !orders.length ? (
        <section className="ow-empty"><h2>No incoming orders</h2><p>Customer requests will appear here.</p></section>
      ) : (
        <section className="ow-order-list">
          {orders.map((order) => (
            <article className="ow-order-card" key={order._id}>
              <img src={getArtworkImageUrl(order.artwork?.imageUrl || order.artworkImageUrl)} alt={order.artworkTitle}
                onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "https://placehold.co/300x250?text=Artwork"; }} />
              <div className="ow-order-info">
                <span className="ow-muted">ORDER #{order._id.slice(-7).toUpperCase()}</span>
                <h2>{order.artwork?.title || order.artworkTitle}</h2>
                <p>Customer: {order.customer?.name || "Customer"} · {order.customer?.email || ""}</p>
                <strong>LKR {Number(order.price || 0).toLocaleString("en-LK")}</strong>
                <span className={`ow-status ow-status-${order.status}`}>{order.status}</span>
                {order.customerNote && <p className="ow-note">Customer note: {order.customerNote}</p>}
                {order.status === "pending" && <div className="ow-card-actions">
                  <button className="ow-primary" disabled={busyId === order._id} onClick={() => changeStatus(order._id, "accepted")}>Accept</button>
                  <button className="ow-danger" disabled={busyId === order._id} onClick={() => changeStatus(order._id, "rejected")}>Reject</button>
                </div>}
                {order.status === "accepted" && <button className="ow-primary" disabled={busyId === order._id}
                  onClick={() => changeStatus(order._id, "completed")}>Mark completed</button>}
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
