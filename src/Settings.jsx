import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "./config/api";
import {
  ArrowLeft,
  UserRound,
  LockKeyhole,
  SlidersHorizontal,
  Save,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Settings as SettingsIcon,
  ShieldCheck,
} from "lucide-react";
import "./Settings.css";

const API_BASE = API_BASE_URL;

export default function Settings() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("personal");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);

  const [user, setUser] = useState(null);

  const [profile, setProfile] = useState({
    first_name: "",
    last_name: "",
    phone: "",
    property_interest: "",
    marketing_opt_out: false,
  });

  const [password, setPassword] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const response = await fetch(`${API_BASE}/auth/get-session.php`, {
        method: "GET",
        credentials: "include",
      });

      const result = await response.json();

      const loggedIn =
        result.logged_in === true || result.data?.logged_in === true;

      const currentUser = result.user || result.data?.user;

      if (!loggedIn || !currentUser) {
        navigate("/signin");
        return;
      }

      setUser(currentUser);

      setProfile({
        first_name: currentUser.first_name || "",
        last_name: currentUser.last_name || "",
        phone: currentUser.phone || "",
        property_interest: currentUser.property_interest || "",
        marketing_opt_out: Boolean(Number(currentUser.marketing_opt_out)),
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: "Unable to load your account information.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleProfileChange = (e) => {
    const { name, value, checked, type } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPassword((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: "", text: "" });

    try {
      const response = await fetch(`${API_BASE}/users/update-settings.php`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(profile),
      });

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Unable to update your profile.");
      }

      const updatedUser = result.data?.user || result.user || result.data;

      if (updatedUser && typeof updatedUser === "object") {
        setUser((previous) => ({
          ...previous,
          ...updatedUser,
        }));
      }

      showMessage(
        "success",
        result.message || "Your profile has been updated successfully.",
      );
    } catch (error) {
      showMessage("error", error.message);
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPasswordSaving(true);
    setMessage({ type: "", text: "" });

    if (password.new_password.length < 8) {
      showMessage(
        "error",
        "Your new password must contain at least 8 characters.",
      );
      setPasswordSaving(false);
      return;
    }

    if (password.new_password !== password.confirm_password) {
      showMessage("error", "Your new passwords do not match.");
      setPasswordSaving(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/users/change-password.php`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(password),
      });

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Unable to change your password.");
      }

      setPassword({
        current_password: "",
        new_password: "",
        confirm_password: "",
      });

      showMessage(
        "success",
        result.message || "Your password has been changed successfully.",
      );
    } catch (error) {
      showMessage("error", error.message);
    } finally {
      setPasswordSaving(false);
    }
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords((previous) => ({
      ...previous,
      [field]: !previous[field],
    }));
  };

  if (loading) {
    return (
      <div className="settings-loading">
        <div className="settings-spinner"></div>
        <p>Loading your settings...</p>
      </div>
    );
  }

  return (
    <div className="settings-page">
      <header className="settings-topbar">
        <Link to="/" className="settings-brand">
          <span className="settings-brand-icon">L</span>
          <span>LuckyCorp</span>
        </Link>

        <Link to="/" className="settings-back">
          <ArrowLeft size={17} />
          Back to home
        </Link>
      </header>

      <main className="settings-container">
        <div className="settings-heading">
          <div className="settings-heading-icon">
            <SettingsIcon size={23} />
          </div>

          <div>
            <span className="settings-eyebrow">YOUR ACCOUNT</span>
            <h1>Account settings</h1>
            <p>Manage your personal information and account preferences.</p>
          </div>
        </div>

        {message.text && (
          <div className={`settings-alert ${message.type}`}>
            {message.type === "success" ? (
              <CheckCircle2 size={19} />
            ) : (
              <AlertCircle size={19} />
            )}
            <span>{message.text}</span>
          </div>
        )}

        <div className="settings-layout">
          <aside className="settings-sidebar">
            <div className="settings-user-card">
              <div className="settings-avatar">
                {profile.first_name?.charAt(0)?.toUpperCase() || "U"}
              </div>

              <div className="settings-user-details">
                <strong>
                  {profile.first_name} {profile.last_name}
                </strong>
                <span>{user?.email}</span>
              </div>
            </div>

            <div className="settings-nav">
              <button
                className={activeTab === "personal" ? "active" : ""}
                onClick={() => setActiveTab("personal")}
              >
                <UserRound size={18} />
                Personal information
              </button>

              <button
                className={activeTab === "security" ? "active" : ""}
                onClick={() => setActiveTab("security")}
              >
                <LockKeyhole size={18} />
                Password & security
              </button>

              <button
                className={activeTab === "preferences" ? "active" : ""}
                onClick={() => setActiveTab("preferences")}
              >
                <SlidersHorizontal size={18} />
                Preferences
              </button>
            </div>

            <div className="settings-security-note">
              <ShieldCheck size={19} />
              <div>
                <strong>Your account matters</strong>
                <p>Keep your information accurate and your password secure.</p>
              </div>
            </div>
          </aside>

          <section className="settings-content">
            {activeTab === "personal" && (
              <form onSubmit={saveProfile}>
                <div className="settings-section-heading">
                  <div>
                    <h2>Personal information</h2>
                    <p>Update the information associated with your account.</p>
                  </div>
                </div>

                <div className="settings-form-grid">
                  <div className="settings-field">
                    <label>First name</label>
                    <input
                      type="text"
                      name="first_name"
                      value={profile.first_name}
                      onChange={handleProfileChange}
                      placeholder="Enter your first name"
                      required
                      maxLength={100}
                    />
                  </div>

                  <div className="settings-field">
                    <label>Last name</label>
                    <input
                      type="text"
                      name="last_name"
                      value={profile.last_name}
                      onChange={handleProfileChange}
                      placeholder="Enter your last name"
                      required
                      maxLength={100}
                    />
                  </div>

                  <div className="settings-field">
                    <label>Phone number</label>
                    <input
                      type="tel"
                      name="phone"
                      value={profile.phone}
                      onChange={handleProfileChange}
                      placeholder="Enter your phone number"
                      maxLength={30}
                    />
                  </div>

                  <div className="settings-field">
                    <label>Email address</label>
                    <input type="email" value={user?.email || ""} disabled />
                    <small>Your email address cannot be changed here.</small>
                  </div>

                  <div className="settings-field">
                    <label>Account type</label>
                    <input
                      type="text"
                      value={user?.account_type || ""}
                      disabled
                    />
                  </div>
                </div>

                <div className="settings-form-footer">
                  <button
                    type="submit"
                    className="settings-save-btn"
                    disabled={saving}
                  >
                    <Save size={17} />
                    {saving ? "Saving changes..." : "Save changes"}
                  </button>
                </div>
              </form>
            )}

            {activeTab === "security" && (
              <form onSubmit={changePassword}>
                <div className="settings-section-heading">
                  <div>
                    <h2>Password & security</h2>
                    <p>Change your password to keep your account secure.</p>
                  </div>
                </div>

                <div className="settings-password-fields">
                  <div className="settings-field">
                    <label>Current password</label>
                    <div className="settings-password-input">
                      <input
                        type={showPasswords.current ? "text" : "password"}
                        name="current_password"
                        value={password.current_password}
                        onChange={handlePasswordChange}
                        placeholder="Enter current password"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility("current")}
                        aria-label="Toggle current password visibility"
                      >
                        {showPasswords.current ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="settings-field">
                    <label>New password</label>
                    <div className="settings-password-input">
                      <input
                        type={showPasswords.new ? "text" : "password"}
                        name="new_password"
                        value={password.new_password}
                        onChange={handlePasswordChange}
                        placeholder="Enter new password"
                        minLength={8}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility("new")}
                        aria-label="Toggle new password visibility"
                      >
                        {showPasswords.new ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                    <small>Use at least 8 characters.</small>
                  </div>

                  <div className="settings-field">
                    <label>Confirm new password</label>
                    <div className="settings-password-input">
                      <input
                        type={showPasswords.confirm ? "text" : "password"}
                        name="confirm_password"
                        value={password.confirm_password}
                        onChange={handlePasswordChange}
                        placeholder="Confirm new password"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility("confirm")}
                        aria-label="Toggle confirm password visibility"
                      >
                        {showPasswords.confirm ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="settings-form-footer">
                  <button
                    type="submit"
                    className="settings-save-btn"
                    disabled={passwordSaving}
                  >
                    <LockKeyhole size={17} />
                    {passwordSaving
                      ? "Updating password..."
                      : "Update password"}
                  </button>
                </div>
              </form>
            )}

            {activeTab === "preferences" && (
              <form onSubmit={saveProfile}>
                <div className="settings-section-heading">
                  <div>
                    <h2>Account preferences</h2>
                    <p>Help us understand what you are looking for.</p>
                  </div>
                </div>

                <div className="settings-field settings-interest-field">
                  <label>What are you interested in?</label>
                  <select
                    name="property_interest"
                    value={profile.property_interest}
                    onChange={handleProfileChange}
                  >
                    <option value="">Select your property interest</option>
                    <option value="Rent">Renting a property</option>
                    <option value="Buy">Buying a property</option>
                    <option value="Sell">Selling a property</option>
                    <option value="Lease">Leasing a property</option>
                    <option value="Invest">Property investment</option>
                  </select>
                </div>

                <div className="settings-preference-option">
                  <div>
                    <strong>Marketing communications</strong>
                    <p>
                      Receive updates, property news and occasional promotional
                      emails from LuckyCorp.
                    </p>
                  </div>

                  <label className="settings-switch">
                    <input
                      type="checkbox"
                      name="marketing_opt_out"
                      checked={!profile.marketing_opt_out}
                      onChange={(e) =>
                        setProfile((previous) => ({
                          ...previous,
                          marketing_opt_out: !e.target.checked,
                        }))
                      }
                    />
                    <span></span>
                  </label>
                </div>

                <div className="settings-form-footer">
                  <button
                    type="submit"
                    className="settings-save-btn"
                    disabled={saving}
                  >
                    <Save size={17} />
                    {saving ? "Saving preferences..." : "Save preferences"}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
