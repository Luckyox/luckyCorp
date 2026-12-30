
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  BriefcaseBusiness,
  RefreshCw,
  Eye,
  X,
  Mail,
  Phone,
  Ban,
  CheckCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import AdminLayout from "../AdminLayout";
import "../Admin.css";
import { ADMIN_API } from "../../config/api";


const API_BASE = ADMIN_API;

export default function Agents() {
  const [agents, setAgents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [admin, setAdmin] = useState(null);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [updatingAgentId, setUpdatingAgentId] = useState(null);

  const navigate = useNavigate();

  const fetchAgents = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE}/get-agents.php`, {
        credentials: "include",
        headers: { Accept: "application/json" },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to retrieve agents.");
      }

      setAgents(data.agents || []);

      setSelectedAgent((current) => {
        if (!current) return null;

        return (
          (data.agents || []).find(
            (agent) => Number(agent.id) === Number(current.id)
          ) || null
        );
      });
    } catch (err) {
      setError(err.message || "Unable to retrieve agents.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    async function initializePage() {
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
          throw new Error(
            data.message || "Unable to verify administrator."
          );
        }

        if (!active) return;

        setAdmin(data.admin);
        await fetchAgents();
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load agents.");
          setLoading(false);
        }
      }
    }

    initializePage();

    return () => {
      active = false;
    };
  }, [navigate]);

  const changeAgentStatus = async (agent) => {
    const currentStatus = agent.status || "Active";
    const newStatus =
      currentStatus === "Active" ? "Suspended" : "Active";

    const confirmed = window.confirm(
      `Are you sure you want to ${newStatus === "Suspended" ? "suspend" : "activate"} this agent?`
    );

    if (!confirmed) return;

    setUpdatingAgentId(agent.id);
    setError("");

    try {
      const response = await fetch(
        `${API_BASE}/update-agent-status.php`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            agent_id: Number(agent.id),
            status: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update agent status.");
      }

      await fetchAgents();
    } catch (err) {
      setError(err.message || "Unable to update agent status.");
    } finally {
      setUpdatingAgentId(null);
    }
  };

  const filteredAgents = useMemo(() => {
    return agents.filter((agent) => {
      const name = `${agent.first_name || ""} ${agent.last_name || ""}`;

      return [name, agent.email, agent.phone].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(search.toLowerCase())
      );
    });
  }, [agents, search]);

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
        <h2>Unable to open Agents</h2>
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
            <h1>Agent Management</h1>
            <p>
              Monitor registered agents and their property listings.
            </p>
          </div>
        </div>

        {error && (
          <div className="admin-users-error">
            {error}
            <button onClick={fetchAgents}>Try again</button>
          </div>
        )}

        <div className="admin-users-summary">
          <div className="admin-users-summary-icon">
            <BriefcaseBusiness size={23} />
          </div>

          <div>
            <span>Total registered agents</span>
            <h2>{agents.length}</h2>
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

          <button
            className="admin-users-refresh"
            onClick={fetchAgents}
            disabled={loading}
            title="Refresh agents"
          >
            <RefreshCw size={17} />
          </button>
        </div>

        <div className="admin-users-table-card">
          <div className="admin-users-table-heading">
            <div>
              <h3>Registered Agents</h3>
              <p>{filteredAgents.length} agents found</p>
            </div>
          </div>

          {loading ? (
            <div className="admin-users-state">
              <RefreshCw
                size={22}
                className="admin-users-spinner"
              />
              <p>Loading agents...</p>
            </div>
          ) : filteredAgents.length === 0 ? (
            <div className="admin-users-state">
              <BriefcaseBusiness size={30} />
              <h3>No agents found</h3>
              <p>Try changing your search.</p>
            </div>
          ) : (
            <div className="admin-users-table-wrapper">
              <table className="admin-users-table">
                <thead>
                  <tr>
                    <th>Agent</th>
                    <th>Contact</th>
                    <th>Properties</th>
                    <th>Email status</th>
                    <th>Account status</th>
                    <th>Registered</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredAgents.map((agent) => {
                    const status = agent.status || "Active";
                    const suspended = status === "Suspended";

                    return (
                      <tr key={agent.id}>
                        <td>
                          <div className="admin-users-person">
                            <div className="admin-users-avatar">
                              {agent.first_name?.charAt(0)?.toUpperCase()}
                              {agent.last_name?.charAt(0)?.toUpperCase()}
                            </div>

                            <div>
                              <strong>
                                {agent.first_name} {agent.last_name}
                              </strong>
                              <span>ID: {agent.id}</span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <div className="admin-users-contact">
                            <span>
                              <Mail size={14} />
                              {agent.email}
                            </span>

                            <span>
                              <Phone size={14} />
                              {agent.phone || "Not provided"}
                            </span>
                          </div>
                        </td>

                        <td>
                          <span className="admin-users-type">
                            {Number(agent.total_properties) || 0}
                          </span>
                        </td>

                        <td>
                          <span
                            className={
                              Number(agent.email_verified) === 1
                                ? "admin-users-verified"
                                : "admin-users-unverified"
                            }
                          >
                            {Number(agent.email_verified) === 1
                              ? "Verified"
                              : "Unverified"}
                          </span>
                        </td>

                        <td>
                          <span
                            className={
                              suspended
                                ? "admin-agent-suspended"
                                : "admin-agent-active"
                            }
                          >
                            {status}
                          </span>
                        </td>

                        <td>{formatDate(agent.created_at)}</td>

                        <td>
                          <div className="admin-users-actions">
                            <button
                              title="View agent"
                              onClick={() => setSelectedAgent(agent)}
                            >
                              <Eye size={16} />
                            </button>

                            <button
                              title={suspended ? "Activate agent" : "Suspend agent"}
                              disabled={updatingAgentId === agent.id}
                              onClick={() => changeAgentStatus(agent)}
                            >
                              {updatingAgentId === agent.id ? (
                                <RefreshCw size={16} className="admin-users-spinner" />
                              ) : suspended ? (
                                <CheckCircle size={16} />
                              ) : (
                                <Ban size={16} />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {selectedAgent && (
          <div className="admin-users-modal-overlay">
            <div className="admin-users-modal admin-users-view-modal">
              <div className="admin-users-modal-heading">
                <div>
                  <h2>Agent Details</h2>
                  <p>Agent account and listing information.</p>
                </div>

                <button onClick={() => setSelectedAgent(null)}>
                  <X size={21} />
                </button>
              </div>

              <div className="admin-users-detail-list">
                {[
                  ["Agent ID", selectedAgent.id],
                  ["First name", selectedAgent.first_name],
                  ["Last name", selectedAgent.last_name],
                  ["Email", selectedAgent.email],
                  ["Phone", selectedAgent.phone || "Not provided"],
                  ["Account type", selectedAgent.account_type],
                  [
                    "Email verification",
                    Number(selectedAgent.email_verified) === 1
                      ? "Verified"
                      : "Unverified",
                  ],
                  ["Account status", selectedAgent.status || "Active"],
                  [
                    "Total properties",
                    Number(selectedAgent.total_properties) || 0,
                  ],
                  [
                    "Registration date",
                    formatDate(selectedAgent.created_at),
                  ],
                ].map(([label, value]) => (
                  <div key={label}>
                    <span>{label}</span>
                    <strong>{value || "—"}</strong>
                  </div>
                ))}
              </div>

              <div className="admin-users-modal-actions">
                <button
                  className="admin-users-cancel"
                  onClick={() => setSelectedAgent(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
