import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Palette,
  UserCheck,
  UserX,
  Clock,
  CheckCircle,
  XCircle,
  ArrowRight,
} from "lucide-react";

import adminService from "../../services/adminService";
import "../../styles/Admin.css";

const AdminDashboard = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const data = await adminService.getAdminSummary();
        setSummary(data.summary);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load dashboard information."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, []);

  const stats = summary
    ? [
        {
          title: "Total Users",
          value: summary.totalUsers,
          icon: Users,
          className: "admin-stat-blue",
        },
        {
          title: "Artists",
          value: summary.totalArtists,
          icon: Palette,
          className: "admin-stat-purple",
        },
        {
          title: "Customers",
          value: summary.totalCustomers,
          icon: Users,
          className: "admin-stat-orange",
        },
        {
          title: "Active Users",
          value: summary.activeUsers,
          icon: UserCheck,
          className: "admin-stat-green",
        },
        {
          title: "Inactive Users",
          value: summary.inactiveUsers,
          icon: UserX,
          className: "admin-stat-red",
        },
        {
          title: "Total Artworks",
          value: summary.totalArtworks,
          icon: Palette,
          className: "admin-stat-blue",
        },
        {
          title: "Pending Artworks",
          value: summary.pendingArtworks,
          icon: Clock,
          className: "admin-stat-orange",
        },
        {
          title: "Approved Artworks",
          value: summary.approvedArtworks,
          icon: CheckCircle,
          className: "admin-stat-green",
        },
        {
          title: "Rejected Artworks",
          value: summary.rejectedArtworks,
          icon: XCircle,
          className: "admin-stat-red",
        },
      ]
    : [];

  if (loading) {
    return (
      <div className="admin-page">
        <p className="admin-message">Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-page">
        <p className="admin-error">{error}</p>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div>
          <span className="admin-eyebrow">ARTSPACE ADMINISTRATION</span>
          <h1>Admin Dashboard</h1>
          <p>Monitor users and manage artwork submissions.</p>
        </div>
      </div>

      <section className="admin-stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="admin-stat-card" key={stat.title}>
              <div className={`admin-stat-icon ${stat.className}`}>
                <Icon size={23} />
              </div>

              <div>
                <p>{stat.title}</p>
                <h2>{stat.value ?? 0}</h2>
              </div>
            </div>
          );
        })}
      </section>

      <section className="admin-actions-section">
        <div className="admin-section-heading">
          <h2>Administration</h2>
          <p>Manage the ArtSpace marketplace.</p>
        </div>

        <div className="admin-action-grid">
          <Link to="/admin/users" className="admin-action-card">
            <div className="admin-action-icon">
              <Users size={25} />
            </div>

            <div>
              <h3>Manage Users</h3>
              <p>View artists and customers and manage account status.</p>
            </div>

            <ArrowRight size={20} />
          </Link>

          <Link to="/admin/artworks" className="admin-action-card">
            <div className="admin-action-icon">
              <Palette size={25} />
            </div>

            <div>
              <h3>Manage Artworks</h3>
              <p>Review artwork submissions and approve or reject them.</p>
            </div>

            <ArrowRight size={20} />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;