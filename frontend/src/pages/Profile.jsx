import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { updateCurrentProfile } from "../services/authService";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    setSaving(true);

    try {
      const data = await updateCurrentProfile({ name, bio });
      updateUser(data.user);
      setMessage(data.message);
    } catch (err) {
      setError(err.response?.data?.message || "Could not update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (!user) return <main className="page-container"><p>Please log in to view your profile.</p></main>;

  return (
    <main className="page-container">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>My Profile</h1>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Account type:</strong> {user.role}</p>

        {message && <p className="form-success">{message}</p>}
        {error && <p className="form-error" role="alert">{error}</p>}

        <label htmlFor="profile-name">Name</label>
        <input id="profile-name" value={name} onChange={(e) => setName(e.target.value)}
          minLength="2" required />

        <label htmlFor="bio">Bio</label>
        <textarea id="bio" value={bio} onChange={(e) => setBio(e.target.value)}
          maxLength="500" rows="4" />

        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save changes"}
        </button>
      </form>
    </main>
  );
}
