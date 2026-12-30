
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck, Eye, EyeOff } from "lucide-react";
import { ADMIN_API } from "../config/api";
import "./AdminRegister.css";

const API = `${ADMIN_API}/admin-register.php`;

export default function AdminRegister() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    confirm_password: "",
    setup_key: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showSetupKey, setShowSetupKey] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError(false);

    if (form.password !== form.confirm_password) {
      setError(true);
      setMessage("Passwords do not match.");
      return;
    }

    if (form.password.length < 8) {
      setError(true);
      setMessage("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(API, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          first_name: form.first_name,
          last_name: form.last_name,
          email: form.email,
          password: form.password,
          setup_key: form.setup_key,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Registration failed.");
      }

      setMessage("Administrator account created successfully. Redirecting to login...");
      setForm({
        first_name: "",
        last_name: "",
        email: "",
        password: "",
        confirm_password: "",
        setup_key: "",
      });

      setTimeout(() => navigate("/admin/login"), 1800);
    } catch (err) {
      setError(true);
      setMessage(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-register-page">
      <div className="admin-register-card">
        <div className="admin-register-icon">
          <ShieldCheck size={28} />
        </div>

        <h1>Create Administrator Account</h1>
        <p className="admin-register-subtitle">
          Register an administrator for the LuckyCorp control panel.
        </p>

        {message && (
          <div className={`admin-register-message ${error ? "error" : "success"}`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="admin-register-row">
            <div className="admin-register-field">
              <label>First name</label>
              <input
                name="first_name"
                value={form.first_name}
                onChange={handleChange}
                placeholder="First name"
                required
              />
            </div>

            <div className="admin-register-field">
              <label>Last name</label>
              <input
                name="last_name"
                value={form.last_name}
                onChange={handleChange}
                placeholder="Last name"
                required
              />
            </div>
          </div>

          <div className="admin-register-field">
            <label>Email address</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="admin@luckycorp.com"
              required
            />
          </div>

          <div className="admin-register-field">
            <label>Password</label>
            <div className="admin-register-password">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="At least 8 characters"
                minLength={8}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="admin-register-field">
            <label>Confirm password</label>
            <input
              type="password"
              name="confirm_password"
              value={form.confirm_password}
              onChange={handleChange}
              placeholder="Enter password again"
              required
            />
          </div>

          <div className="admin-register-field">
            <label>Private registration key</label>
            <div className="admin-register-password">
              <input
                type={showSetupKey ? "text" : "password"}
                name="setup_key"
                value={form.setup_key}
                onChange={handleChange}
                placeholder="Enter your private setup key"
                required
              />
              <button
                type="button"
                onClick={() => setShowSetupKey(!showSetupKey)}
                aria-label={showSetupKey ? "Hide setup key" : "Show setup key"}
              >
                {showSetupKey ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="admin-register-submit"
            disabled={loading}
          >
            {loading ? "Creating account..." : "Create Administrator Account"}
          </button>
        </form>

        <p className="admin-register-footer">
          Already have an account? <Link to="/admin/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
