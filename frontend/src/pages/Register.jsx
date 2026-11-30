import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "customer",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setSubmitting(true);
    try {
      const { confirmPassword, ...registrationData } = form;
      const newUser = await register(registrationData);
      navigate(newUser.role === "artist" ? "/artist" : "/");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Create an account</h1>
        <p>Join the ArtSpace community.</p>

        {error && <p className="form-error" role="alert">{error}</p>}

        <label htmlFor="name">Full name</label>
        <input id="name" name="name" value={form.name} onChange={handleChange}
          autoComplete="name" minLength="2" required />

        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" value={form.email}
          onChange={handleChange} autoComplete="email" required />

        <label htmlFor="role">Account type</label>
        <select id="role" name="role" value={form.role} onChange={handleChange}>
          <option value="customer">Customer</option>
          <option value="artist">Artist</option>
        </select>

        <label htmlFor="password">Password (minimum 6 characters)</label>

<div className="password-input-wrapper">
  <input
    id="password"
    name="password"
    type={showPassword ? "text" : "password"}
    value={form.password}
    onChange={handleChange}
    autoComplete="new-password"
    minLength="6"
    required
  />

  <button
    type="button"
    className="password-toggle"
    onClick={() => setShowPassword(!showPassword)}
    aria-label={showPassword ? "Hide password" : "Show password"}
  >
   {showPassword ? "🙈" : "👁"}
  </button>
</div>
        <label htmlFor="confirmPassword">Confirm password</label>

<div className="password-input-wrapper">
  <input
    id="confirmPassword"
    name="confirmPassword"
    type={showConfirmPassword ? "text" : "password"}
    value={form.confirmPassword}
    onChange={handleChange}
    autoComplete="new-password"
    minLength="6"
    required
  />

  <button
    type="button"
    className="password-toggle"
    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
  >
    {showConfirmPassword ?"🙈" : "👁"} 
  </button>
</div>
        <button type="submit" disabled={submitting}>
          {submitting ? "Creating account..." : "Register"}
        </button>

        <p>Already registered? <Link to="/login">Login</Link></p>
      </form>
    </main>
  );
}
