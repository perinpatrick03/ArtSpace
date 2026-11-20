import React, { useEffect, useState } from "react";
import { Search, Users, UserCheck, UserX } from "lucide-react";

import adminService from "../../services/adminService";
import "../../styles/Admin.css";

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const filters = {};

      if (role !== "all") {
        filters.role = role;
      }

      if (search.trim()) {
        filters.search = search.trim();
      }

      const data = await adminService.getAllUsers(filters);
      setUsers(data.users || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load users."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delay = setTimeout(() => {
      fetchUsers();
    }, 300);

    return () => clearTimeout(delay);
  }, [search, role]);

  const handleStatusChange = async (user) => {
    const newStatus = !user.isActive;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        newStatus ? "activate" : "deactivate"
      } ${user.name}'s account?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(user._id);
      setError("");

      await adminService.updateUserStatus(user._id, newStatus);

      setUsers((previousUsers) =>
        previousUsers.map((item) =>
          item._id === user._id
            ? { ...item, isActive: newStatus }
            : item
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update account status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div>
          <span className="admin-eyebrow">USER MANAGEMENT</span>
          <h1>Manage Users</h1>
          <p>View registered users and manage their account status.</p>
        </div>

        <div className="admin-header-count">
          <Users size={20} />
          <span>{users.length} users</span>
        </div>
      </div>

      <div className="admin-toolbar">
        <div className="admin-search-box">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          className="admin-filter-select"
          value={role}
          onChange={(event) => setRole(event.target.value)}
        >
          <option value="all">All Users</option>
          <option value="artist">Artists</option>
          <option value="customer">Customers</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      {error && <div className="admin-error">{error}</div>}

      <div className="admin-table-container">
        {loading ? (
          <p className="admin-message">Loading users...</p>
        ) : users.length === 0 ? (
          <div className="admin-empty-state">
            <Users size={38} />
            <h3>No users found</h3>
            <p>Try changing your search or role filter.</p>
          </div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Account Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr key={user._id}>
                  <td>
                    <div className="admin-user-name">
                      <div className="admin-avatar">
                        {user.name?.charAt(0)?.toUpperCase() || "U"}
                      </div>
                      <span>{user.name}</span>
                    </div>
                  </td>

                  <td>{user.email}</td>

                  <td>
                    <span className={`admin-role-badge role-${user.role}`}>
                      {user.role}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`admin-status-badge ${
                        user.isActive ? "status-active" : "status-inactive"
                      }`}
                    >
                      {user.isActive ? (
                        <UserCheck size={15} />
                      ) : (
                        <UserX size={15} />
                      )}
                      {user.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td>
                    {user.role === "admin" ? (
                      <span className="admin-protected-label">
                        Protected
                      </span>
                    ) : (
                      <button
                        type="button"
                        className={`admin-status-button ${
                          user.isActive
                            ? "deactivate-button"
                            : "activate-button"
                        }`}
                        onClick={() => handleStatusChange(user)}
                        disabled={updatingId === user._id}
                      >
                        {updatingId === user._id
                          ? "Updating..."
                          : user.isActive
                          ? "Deactivate"
                          : "Activate"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ManageUsers;