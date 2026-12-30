
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  BriefcaseBusiness,
  House,
  CheckCircle,
  Clock,
  MapPin,
  CalendarDays,
} from "lucide-react";

import AdminLayout from "./AdminLayout";
import "./Admin.css";
import { ADMIN_API } from "../config/api";


const SESSION_API = `${ADMIN_API}/admin-session.php`;

const STATS_API = `${ADMIN_API}/admin-stats.php`;

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [admin, setAdmin] = useState(null);
  const [stats, setStats] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentProperties, setRecentProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const sessionResponse = await fetch(SESSION_API, {
          credentials: "include",
          headers: { Accept: "application/json" },
        });

        const sessionData = await sessionResponse.json();

        if (!active) return;

        if (
          sessionResponse.status === 401 ||
          sessionResponse.status === 403
        ) {
          navigate("/admin/login", { replace: true });
          return;
        }

        if (!sessionResponse.ok || !sessionData.success) {
          throw new Error(
            sessionData.message || "Unable to verify administrator."
          );
        }

        setAdmin(sessionData.admin);

        const statsResponse = await fetch(STATS_API, {
          credentials: "include",
          headers: { Accept: "application/json" },
        });

        const statsData = await statsResponse.json();

        if (!active) return;

        if (!statsResponse.ok || !statsData.success) {
          throw new Error(
            statsData.message || "Unable to load dashboard statistics."
          );
        }

        setStats(statsData.statistics);
        setRecentUsers(statsData.recent_users || []);
        setRecentProperties(statsData.recent_properties || []);
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load dashboard.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, [navigate]);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date.replace(" ", "T")).toLocaleDateString(
      "en-NG",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );
  };

  const formatPrice = (price, currency) => {
    const amount = Number(price);

    if (!Number.isFinite(amount)) return "Price unavailable";

    return `${currency || "NGN"} ${amount.toLocaleString("en-NG")}`;
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="admin-spinner"></div>
        <p>Loading LuckyCorp dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-loading">
        <h2>Unable to load dashboard</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>
          Try again
        </button>
      </div>
    );
  }

  if (!admin || !stats) return null;

  const statCards = [
    {
      label: "Total Users",
      value: stats.total_users,
      icon: Users,
      description: "Registered platform users",
    },
    {
      label: "Total Agents",
      value: stats.total_agents,
      icon: BriefcaseBusiness,
      description: "Registered property agents",
    },
    {
      label: "Total Properties",
      value: stats.total_properties,
      icon: House,
      description: "All property listings",
    },
    {
      label: "Available Properties",
      value: stats.available_properties,
      icon: CheckCircle,
      description: "Currently available listings",
    },
    {
      label: "Pending Reviews",
      value: stats.pending_properties,
      icon: Clock,
      description: "Draft listings awaiting review",
    },
  ];

  return (
    <AdminLayout admin={admin}>
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">LUCKYCORP CONTROL PANEL</p>
          <h1>Dashboard Overview</h1>
          <p>
            Welcome back, {admin.name || admin.first_name}.
            Here's what's happening on your platform.
          </p>
        </div>
      </div>

      <div className="admin-stat-grid">
        {statCards.map((item) => {
          const Icon = item.icon;

          return (
            <div className="admin-stat-card" key={item.label}>
              <div className="admin-stat-top">
                <span>{item.label}</span>
                <div className="admin-stat-icon">
                  <Icon size={20} />
                </div>
              </div>

              <h2>{Number(item.value).toLocaleString("en-NG")}</h2>
              <p>{item.description}</p>
            </div>
          );
        })}
      </div>

      <div className="admin-dashboard-sections">
        <section className="admin-data-card">
          <div className="admin-section-heading">
            <div>
              <h2>Recent Registrations</h2>
              <p>Latest users joining LuckyCorp</p>
            </div>
            <Users size={20} />
          </div>

          {recentUsers.length === 0 ? (
            <p className="admin-empty">No registrations found.</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Account type</th>
                    <th>Date joined</th>
                  </tr>
                </thead>

                <tbody>
                  {recentUsers.map((user) => (
                    <tr key={user.id}>
                      <td>
                        <strong>
                          {user.first_name} {user.last_name}
                        </strong>
                        <span>{user.email}</span>
                      </td>
                      <td>
                        <span className="admin-role">
                          {user.account_type}
                        </span>
                      </td>
                      <td>{formatDate(user.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="admin-data-card">
          <div className="admin-section-heading">
            <div>
              <h2>Recent Properties</h2>
              <p>Latest property listings submitted</p>
            </div>
            <House size={20} />
          </div>

          {recentProperties.length === 0 ? (
            <p className="admin-empty">No property listings found.</p>
          ) : (
            <div className="admin-property-list">
              {recentProperties.map((property) => (
                <div className="admin-property-item" key={property.id}>
                  <div className="admin-property-icon">
                    <House size={19} />
                  </div>

                  <div className="admin-property-info">
                    <strong>{property.title}</strong>

                    <span>
                      <MapPin size={13} />
                      {property.city}, {property.state}
                    </span>

                    <span>
                      <CalendarDays size={13} />
                      {formatDate(property.created_at)}
                    </span>

                    <small>
                      Agent:{" "}
                      {property.agent_first_name
                        ? `${property.agent_first_name} ${property.agent_last_name || ""}`
                        : "Not assigned"}
                    </small>
                  </div>

                  <div className="admin-property-right">
                    <strong>
                      {formatPrice(property.price, property.currency)}
                    </strong>

                    <span
                      className={`admin-status ${property.status?.toLowerCase()}`}
                    >
                      {property.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AdminLayout>
  );
}
