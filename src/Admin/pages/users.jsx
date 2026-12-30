import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Users as UsersIcon,
  RefreshCw,
  Plus,
  Eye,
  Pencil,
  Trash2,
  X,
  Mail,
  Phone,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../AdminLayout";
import "../Admin.css";
import { ADMIN_API } from "../../config/api";

const API_BASE = ADMIN_API;

const EMPTY_FORM = {
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  account_type: "Renter",
  property_interest: "",
  password: "",
};

const ACCOUNT_TYPES = ["Renter", "Agent", "Landlord", "Buyer", "Seller"];

export default function Users() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [accountType, setAccountType] = useState("All");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();
  const [admin, setAdmin] = useState(null);
  const [modal, setModal] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const fetchUsers = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE}/get-users.php`, {
        credentials: "include",
        headers: { Accept: "application/json" },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to retrieve users.");
      }

      setUsers(data.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    async function initializeUsersPage() {
      try {
        const response = await fetch(`${API_BASE}/admin-session.php`, {
          credentials: "include",
          headers: { Accept: "application/json" },
        });

        const data = await response.json();

        if (response.status === 401 || response.status === 403) {
          navigate("/admin/login", { replace: true });
          return;
        }

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to verify administrator.");
        }

        if (!active) return;

        setAdmin(data.admin);
        await fetchUsers();
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load users.");
          setLoading(false);
        }
      }
    }

    initializeUsersPage();

    return () => {
      active = false;
    };
  }, [navigate]);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const name = `${user.first_name || ""} ${user.last_name || ""}`;

      const matchesSearch = [name, user.email, user.phone].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(search.toLowerCase()),
      );

      const matchesType =
        accountType === "All" ||
        String(user.account_type || "").toLowerCase() ===
          accountType.toLowerCase();

      return matchesSearch && matchesType;
    });
  }, [users, search, accountType]);

  const openAddModal = () => {
    setForm(EMPTY_FORM);
    setSelectedUser(null);
    setError("");
    setModal("add");
  };

  const openEditModal = (user) => {
    setSelectedUser(user);

    setForm({
      first_name: user.first_name || "",
      last_name: user.last_name || "",
      email: user.email || "",
      phone: user.phone || "",
      account_type: user.account_type || "Renter",
      property_interest: user.property_interest || "",
      password: "",
    });

    setError("");
    setModal("edit");
  };

  const openViewModal = (user) => {
    setSelectedUser(user);
    setModal("view");
  };

  const closeModal = () => {
    if (saving) return;
    setModal("");
    setSelectedUser(null);
    setError("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    const isEditing = modal === "edit";

    const endpoint = isEditing ? "update-user.php" : "create-user.php";

    const payload = isEditing ? { ...form, id: selectedUser.id } : form;

    try {
      const response = await fetch(`${API_BASE}/${endpoint}`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save user.");
      }

      setModal("");
      setSelectedUser(null);
      setForm(EMPTY_FORM);

      setSuccess(
        isEditing ? "User updated successfully." : "User created successfully.",
      );

      await fetchUsers();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (user) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete ${user.first_name} ${user.last_name}? This action cannot be undone.`,
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_BASE}/delete-user.php`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ id: user.id }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete user.");
      }

      setSuccess("User deleted successfully.");
      await fetchUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  const formatDate = (date) => {
    if (!date) return "—";

    const parsed = new Date(String(date).replace(" ", "T"));

    return Number.isNaN(parsed.getTime())
      ? "—"
      : parsed.toLocaleDateString("en-NG", {
          day: "numeric",
          month: "short",
          year: "numeric",
        });
  };

  if (!admin) {
  return error ? (
    <div className="admin-loading">
      <h2>Unable to open Users</h2>
      <p>{error}</p>
      <button onClick={() => navigate("/admin/login")}>
        Return to Admin Login
      </button>
    </div>
  ) : null;
}

return (
  <AdminLayout admin={admin}>
    <div className="admin-users-page">
      <div className="admin-users-heading">
        <div>
          <h1>User Management</h1>
          <p>View, create and manage registered LuckyCorp users.</p>
        </div>

        <button className="admin-users-add" onClick={openAddModal}>
          <Plus size={17} />
          Add User
        </button>
      </div>

      {success && (
        <div className="admin-users-success">
          {success}
          <button onClick={() => setSuccess("")}>
            <X size={15} />
          </button>
        </div>
      )}

      {error && !modal && (
        <div className="admin-users-error">
          {error}
          <button onClick={fetchUsers}>Try again</button>
        </div>
      )}

      <div className="admin-users-summary">
        <div className="admin-users-summary-icon">
          <UsersIcon size={23} />
        </div>

        <div>
          <span>Total registered users</span>
          <h2>{users.length}</h2>
        </div>
      </div>

      <div className="admin-users-toolbar">
        <div className="admin-users-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search by name, email or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={accountType}
          onChange={(e) => setAccountType(e.target.value)}
        >
          <option value="All">All account types</option>

          {ACCOUNT_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>

        <button
          className="admin-users-refresh"
          onClick={fetchUsers}
          disabled={loading}
          title="Refresh users"
        >
          <RefreshCw size={17} />
        </button>
      </div>

      <div className="admin-users-table-card">
        <div className="admin-users-table-heading">
          <div>
            <h3>Registered Users</h3>
            <p>{filteredUsers.length} users found</p>
          </div>
        </div>

        {loading ? (
          <div className="admin-users-state">
            <RefreshCw size={22} className="admin-users-spinner" />
            <p>Loading users...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="admin-users-state">
            <UsersIcon size={30} />
            <h3>No users found</h3>
            <p>Try changing your search or account type.</p>
          </div>
        ) : (
          <div className="admin-users-table-wrapper">
            <table className="admin-users-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Contact</th>
                  <th>Account type</th>
                  <th>Email status</th>
                  <th>Registered</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="admin-users-person">
                        <div className="admin-users-avatar">
                          {user.first_name?.charAt(0)?.toUpperCase()}
                          {user.last_name?.charAt(0)?.toUpperCase()}
                        </div>

                        <div>
                          <strong>
                            {user.first_name} {user.last_name}
                          </strong>
                          <span>ID: {user.id}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="admin-users-contact">
                        <span>
                          <Mail size={14} />
                          {user.email}
                        </span>

                        <span>
                          <Phone size={14} />
                          {user.phone || "Not provided"}
                        </span>
                      </div>
                    </td>

                    <td>
                      <span className="admin-users-type">
                        {user.account_type || "Unknown"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={
                          Number(user.email_verified) === 1
                            ? "admin-users-verified"
                            : "admin-users-unverified"
                        }
                      >
                        {Number(user.email_verified) === 1
                          ? "Verified"
                          : "Unverified"}
                      </span>
                    </td>

                    <td>{formatDate(user.created_at)}</td>

                    <td>
                      <div className="admin-users-actions">
                        <button
                          title="View user"
                          onClick={() => openViewModal(user)}
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          title="Edit user"
                          onClick={() => openEditModal(user)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          title="Delete user"
                          className="delete"
                          onClick={() => handleDelete(user)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {(modal === "add" || modal === "edit") && (
        <div className="admin-users-modal-overlay">
          <div className="admin-users-modal">
            <div className="admin-users-modal-heading">
              <div>
                <h2>{modal === "add" ? "Add New User" : "Edit User"}</h2>
                <p>
                  {modal === "add"
                    ? "Create a new LuckyCorp user account."
                    : "Update this user's account information."}
                </p>
              </div>

              <button onClick={closeModal} disabled={saving}>
                <X size={21} />
              </button>
            </div>

            {error && <div className="admin-users-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="admin-users-form-grid">
                <label>
                  First name
                  <input
                    name="first_name"
                    value={form.first_name}
                    onChange={handleChange}
                    required
                    maxLength={100}
                  />
                </label>

                <label>
                  Last name
                  <input
                    name="last_name"
                    value={form.last_name}
                    onChange={handleChange}
                    required
                    maxLength={100}
                  />
                </label>

                <label>
                  Email address
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    maxLength={255}
                  />
                </label>

                <label>
                  Phone number
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    maxLength={30}
                  />
                </label>

                <label>
                  Account type
                  <select
                    name="account_type"
                    value={form.account_type}
                    onChange={handleChange}
                    required
                  >
                    {ACCOUNT_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Property interest
                  <input
                    name="property_interest"
                    value={form.property_interest}
                    onChange={handleChange}
                    maxLength={50}
                    placeholder="e.g. Residential"
                  />
                </label>

                <label className="admin-users-full-field">
                  {modal === "add" ? "Password" : "New password (optional)"}

                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    required={modal === "add"}
                    minLength={8}
                    autoComplete="new-password"
                    placeholder={
                      modal === "add"
                        ? "At least 8 characters"
                        : "Leave empty to keep existing password"
                    }
                  />
                </label>
              </div>

              <div className="admin-users-modal-actions">
                <button
                  type="button"
                  className="admin-users-cancel"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-users-save"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : modal === "add"
                      ? "Create User"
                      : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modal === "view" && selectedUser && (
        <div className="admin-users-modal-overlay">
          <div className="admin-users-modal admin-users-view-modal">
            <div className="admin-users-modal-heading">
              <div>
                <h2>User Details</h2>
                <p>Account information and registration details.</p>
              </div>

              <button onClick={closeModal}>
                <X size={21} />
              </button>
            </div>

            <div className="admin-users-detail-list">
              {[
                ["User ID", selectedUser.id],
                ["First name", selectedUser.first_name],
                ["Last name", selectedUser.last_name],
                ["Email", selectedUser.email],
                ["Phone", selectedUser.phone || "Not provided"],
                ["Account type", selectedUser.account_type],
                [
                  "Property interest",
                  selectedUser.property_interest || "Not provided",
                ],
                [
                  "Email verification",
                  Number(selectedUser.email_verified) === 1
                    ? "Verified"
                    : "Unverified",
                ],
                ["Registration date", formatDate(selectedUser.created_at)],
              ].map(([label, value]) => (
                <div key={label}>
                  <span>{label}</span>
                  <strong>{value || "—"}</strong>
                </div>
              ))}
            </div>

            <div className="admin-users-modal-actions">
              <button className="admin-users-cancel" onClick={closeModal}>
                Close
              </button>

              <button
                className="admin-users-save"
                onClick={() => openEditModal(selectedUser)}
              >
                <Pencil size={15} />
                Edit User
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
  </AdminLayout>
  );
}
