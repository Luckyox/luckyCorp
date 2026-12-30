
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  House,
  MapPin,
  Eye,
  CheckCircle,
  XCircle,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../AdminLayout";
import "../Admin.css";
import "./Properties.css";
import { ADMIN_API } from "../../config/api";

const API_BASE = ADMIN_API;

const STATUSES = [
  "All",
  "Pending",
  "Available",
  "Rejected",
  "Draft",
  "Sold",
  "Rented",
];

export default function Properties() {
  const navigate = useNavigate();

  const [admin, setAdmin] = useState(null);
  const [properties, setProperties] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [processingId, setProcessingId] = useState(null);
  const [rejectingProperty, setRejectingProperty] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const fetchProperties = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE}/get-properties.php`, {
        credentials: "include",
        headers: { Accept: "application/json" },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to retrieve properties.");
      }

      setProperties(data.properties || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        const response = await fetch(`${API_BASE}/admin-session.php`, {
          credentials: "include",
          headers: { Accept: "application/json" },
        });

        const data = await response.json();

        if (!active) return;

        if (response.status === 401 || response.status === 403) {
          navigate("/admin/login", { replace: true });
          return;
        }

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to verify administrator.");
        }

        setAdmin(data.admin);
        await fetchProperties();
      } catch (err) {
        if (active) {
          setError(err.message);
          setLoading(false);
        }
      }
    }

    initialize();

    return () => {
      active = false;
    };
  }, [navigate]);

  const approveProperty = async (property) => {
    const confirmed = window.confirm(
      `Approve "${property.title}"? This will make it publicly available.`
    );

    if (!confirmed) return;

    setProcessingId(property.id);
    setActionError("");

    try {
      const response = await fetch(`${API_BASE}/approve-property.php`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          property_id: Number(property.id),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to approve property.");
      }

      await fetchProperties();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setProcessingId(null);
    }
  };

  const openRejectDialog = (property) => {
    setRejectingProperty(property);
    setRejectionReason("");
    setActionError("");
  };

  const rejectProperty = async (event) => {
    event.preventDefault();

    if (!rejectingProperty) return;

    const reason = rejectionReason.trim();

    if (!reason) {
      setActionError("Please provide a rejection reason.");
      return;
    }

    setProcessingId(rejectingProperty.id);
    setActionError("");

    try {
      const response = await fetch(`${API_BASE}/reject-property.php`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          property_id: Number(rejectingProperty.id),
          rejection_reason: reason,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to reject property.");
      }

      setRejectingProperty(null);
      setRejectionReason("");
      await fetchProperties();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setProcessingId(null);
    }
  };

  const filteredProperties = useMemo(() => {
    return properties.filter((property) => {
      const agent = `${property.agent_first_name || ""} ${
        property.agent_last_name || ""
      }`;

      const matchesSearch = [
        property.title,
        property.city,
        property.state,
        agent,
      ].some((value) =>
        String(value || "").toLowerCase().includes(search.toLowerCase())
      );

      const matchesStatus =
        status === "All" ||
        String(property.status || "").toLowerCase() === status.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [properties, search, status]);

  const counts = {
    total: properties.length,
    pending: properties.filter((p) => p.status === "Pending").length,
    available: properties.filter((p) => p.status === "Available").length,
    rejected: properties.filter((p) => p.status === "Rejected").length,
    draft: properties.filter((p) => p.status === "Draft").length,
    sold: properties.filter((p) => p.status === "Sold").length,
    rented: properties.filter((p) => p.status === "Rented").length,
  };

  if (!admin) {
    return error ? (
      <div className="admin-loading">
        <h2>Unable to open Properties</h2>
        <p>{error}</p>
        <button onClick={() => navigate("/admin/login")}>
          Return to Admin Login
        </button>
      </div>
    ) : null;
  }

  return (
    <AdminLayout admin={admin}>
      <div className="admin-properties-page">
        <div className="admin-page-heading">
          <div>
            <p className="admin-eyebrow">LUCKYCORP MANAGEMENT</p>
            <h1>Property Management</h1>
            <p>Monitor and review property listings submitted by agents.</p>
          </div>
        </div>

        <div className="admin-property-stats">
          {[
            ["Total Properties", counts.total],
            ["Pending Review", counts.pending],
            ["Available", counts.available],
            ["Rejected", counts.rejected],
            ["Draft", counts.draft],
            ["Sold", counts.sold],
            ["Rented", counts.rented],
          ].map(([label, value]) => (
            <div className="admin-property-stat" key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </div>

        <div className="admin-properties-toolbar">
          <div className="admin-properties-search">
            <Search size={18} />
            <input
              placeholder="Search title, location or agent..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((item) => (
              <option key={item} value={item}>
                {item === "All" ? "All statuses" : item}
              </option>
            ))}
          </select>

          <button
            className="admin-properties-refresh"
            onClick={fetchProperties}
            disabled={loading}
          >
            <RefreshCw size={17} />
          </button>
        </div>

        {error && <div className="admin-error-message">{error}</div>}
        {actionError && (
          <div className="admin-error-message">{actionError}</div>
        )}

        <div className="admin-properties-table-card">
          <div className="admin-properties-table-heading">
            <div>
              <h2>All Property Listings</h2>
              <p>{filteredProperties.length} properties found</p>
            </div>
          </div>

          {loading ? (
            <div className="admin-properties-state">
              <RefreshCw className="admin-properties-spinner" size={23} />
              <p>Loading properties...</p>
            </div>
          ) : filteredProperties.length === 0 ? (
            <div className="admin-properties-state">
              <House size={30} />
              <h3>No properties found</h3>
              <p>Try changing your search or status filter.</p>
            </div>
          ) : (
            <div className="admin-properties-table-wrapper">
              <table className="admin-properties-table">
                <thead>
                  <tr>
                    <th>Property</th>
                    <th>Location</th>
                    <th>Agent</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredProperties.map((property) => (
                    <tr key={property.id}>
                      <td>
                        <div className="admin-property-name">
                          <strong>{property.title}</strong>
                          <span>ID: {property.id}</span>
                        </div>
                      </td>

                      <td>
                        <span className="admin-property-location">
                          <MapPin size={14} />
                          {property.city}, {property.state}
                        </span>
                      </td>

                      <td>
                        {property.agent_first_name
                          ? `${property.agent_first_name} ${
                              property.agent_last_name || ""
                            }`
                          : "Not assigned"}
                      </td>

                      <td>
                        {property.currency || "NGN"}{" "}
                        {Number(property.price || 0).toLocaleString("en-NG")}
                      </td>

                      <td>
                        <span
                          className={`admin-property-status ${String(
                            property.status || ""
                          ).toLowerCase()}`}
                        >
                          {property.status || "Unknown"}
                        </span>
                      </td>

                      <td>
                        <div className="admin-property-actions">
                          <button
                            className="admin-property-view"
                            title="View property"
                            onClick={() =>
                              navigate(`/admin/properties/${property.id}`)
                            }
                          >
                            <Eye size={16} />
                            View
                          </button>

                          {property.status === "Pending" && (
                            <>
                              <button
                                className="admin-property-approve"
                                disabled={processingId === property.id}
                                onClick={() => approveProperty(property)}
                                title="Approve property"
                              >
                                <CheckCircle size={15} />
                                Approve
                              </button>

                              <button
                                className="admin-property-reject"
                                disabled={processingId === property.id}
                                onClick={() => openRejectDialog(property)}
                                title="Reject property"
                              >
                                <XCircle size={15} />
                                Reject
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {rejectingProperty && (
        <div
          className="admin-reject-overlay"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              processingId !== rejectingProperty.id
            ) {
              setRejectingProperty(null);
              setActionError("");
            }
          }}
        >
          <form className="admin-reject-modal" onSubmit={rejectProperty}>
            <div className="admin-reject-modal-heading">
              <div>
                <h2>Reject Property</h2>
                <p>
                  Provide a reason so the agent understands what needs to be
                  corrected.
                </p>
              </div>

              <button
                type="button"
                className="admin-reject-close"
                disabled={processingId === rejectingProperty.id}
                onClick={() => {
                  setRejectingProperty(null);
                  setActionError("");
                }}
              >
                <X size={19} />
              </button>
            </div>

            <div className="admin-reject-property-name">
              {rejectingProperty.title}
            </div>

            <label htmlFor="rejectionReason">Reason for rejection</label>

            <textarea
              id="rejectionReason"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Explain what is wrong with this listing..."
              rows={5}
              maxLength={2000}
              required
            />

            <span className="admin-reject-character-count">
              {rejectionReason.length}/2000 characters
            </span>

            {actionError && (
              <div className="admin-error-message">{actionError}</div>
            )}

            <div className="admin-reject-modal-actions">
              <button
                type="button"
                className="admin-reject-cancel"
                disabled={processingId === rejectingProperty.id}
                onClick={() => {
                  setRejectingProperty(null);
                  setActionError("");
                }}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="admin-reject-confirm"
                disabled={processingId === rejectingProperty.id}
              >
                {processingId === rejectingProperty.id
                  ? "Rejecting..."
                  : "Confirm Rejection"}
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}
