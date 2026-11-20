import { useEffect, useState } from "react";
import {
  getArtistOrders,
  updateOrderStatus,
} from "../../services/orderService";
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
      setError(
        err.response?.data?.message ||
          "Unable to load incoming orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const changeStatus = async (id, status) => {
    try {
      setBusyId(id);
      setError("");

      await updateOrderStatus(id, status);
      await loadOrders();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update order status."
      );
    } finally {
      setBusyId("");
    }
  };

  return (
    <main className="ow-page artist-orders-page">

      {/* Page Header */}
      <header className="ow-header artist-orders-header">
        <p className="ow-eyebrow">ARTIST WORKSPACE</p>

        <h1>Incoming Orders</h1>

        <p>
          Manage customer requests and keep track of your artwork orders.
        </p>
      </header>

      {error && (
        <p className="ow-alert ow-error">{error}</p>
      )}

      {/* Loading */}
      {loading ? (
        <div className="artist-orders-state">
          <p>Loading incoming orders...</p>
        </div>
      ) : !orders.length ? (

        /* Empty State */
        <section className="artist-orders-empty">
          <div className="artist-empty-icon">♡</div>

          <h2>No Incoming Orders Yet</h2>

          <p>
            When customers place orders for your artworks,
            their requests will appear here.
          </p>
        </section>

      ) : (

        /* Orders */
        <section className="artist-orders-list">

          {orders.map((order) => {
            const imageUrl = getArtworkImageUrl(
              order.artwork?.imageUrl || order.artworkImageUrl
            );

            return (
              <article
                className="artist-order-card"
                key={order._id}
              >

                {/* Artwork Image */}
                <div className="artist-order-image">
                  <img
                    src={imageUrl}
                    alt={order.artworkTitle || "Artwork"}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src =
                        "https://placehold.co/600x500?text=Artwork";
                    }}
                  />
                </div>

                {/* Order Information */}
                <div className="artist-order-content">

                  <div className="artist-order-heading">

                    <div>
                      <span className="ow-muted">
                        ORDER #{order._id.slice(-7).toUpperCase()}
                      </span>

                      <h2>
                        {order.artwork?.title || order.artworkTitle}
                      </h2>
                    </div>

                    <span
                      className={`ow-status ow-status-${order.status}`}
                    >
                      {order.status}
                    </span>

                  </div>

                  {/* Customer Details */}
                  <section className="artist-customer-panel">

                    <h3>Customer Information</h3>

                    <div className="artist-customer-grid">

                      <div className="artist-customer-item">
                        <span>Customer Name</span>
                        <strong>
                          {order.customer?.name || "Customer"}
                        </strong>
                      </div>

                      <div className="artist-customer-item">
                        <span>Email Address</span>
                        <strong>
                          {order.customer?.email || "Not available"}
                        </strong>
                      </div>

                      <div className="artist-customer-item">
                        <span>Contact Number</span>
                        <strong>
                          {order.customerPhone || "Not provided"}
                        </strong>
                      </div>

                      <div className="artist-customer-item artist-address">
                        <span>Delivery Address</span>
                        <strong>
                          {order.deliveryAddress || "Not provided"}
                        </strong>
                      </div>

                    </div>
                  </section>

                  {/* Price */}
                  <div className="artist-order-price">
                    <span>Artwork Price</span>

                    <strong>
                      LKR{" "}
                      {Number(order.price || 0).toLocaleString("en-LK")}
                    </strong>
                  </div>

                  {/* Customer Note */}
                  {order.customerNote && (
                    <div className="artist-customer-note">
                      <span>Customer Note</span>
                      <p>{order.customerNote}</p>
                    </div>
                  )}

                  {/* Action Buttons */}
                  {order.status === "pending" && (
                    <div className="artist-order-actions">

                      <button
                        className="artist-accept-button"
                        disabled={busyId === order._id}
                        onClick={() =>
                          changeStatus(order._id, "accepted")
                        }
                      >
                        {busyId === order._id
                          ? "Please wait..."
                          : "Accept Order"}
                      </button>

                      <button
                        className="artist-reject-button"
                        disabled={busyId === order._id}
                        onClick={() =>
                          changeStatus(order._id, "rejected")
                        }
                      >
                        Reject Order
                      </button>

                    </div>
                  )}

                  {order.status === "accepted" && (
                    <div className="artist-order-actions">

                      <button
                        className="artist-complete-button"
                        disabled={busyId === order._id}
                        onClick={() =>
                          changeStatus(order._id, "completed")
                        }
                      >
                        {busyId === order._id
                          ? "Please wait..."
                          : "Mark as Completed"}
                      </button>

                    </div>
                  )}

                </div>
              </article>
            );
          })}

        </section>
      )}

    </main>
  );
}