
import { useCallback, useEffect, useState } from "react";
import {
  Users,
  BriefcaseBusiness,
  House,
  CheckCircle,
  Clock,
  XCircle,
  Download,
  RefreshCw,
  CalendarDays,
  TrendingUp,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../AdminLayout";
import "../Admin.css";
import "./Reports.css";
import { ADMIN_API } from "../../config/api";

const API_BASE = ADMIN_API;

const SESSION_API = `${API_BASE}/admin-session.php`;
const REPORTS_API = `${API_BASE}/get-reports.php`;

const today = new Date().toISOString().slice(0, 10);
const monthStart = `${today.slice(0, 7)}-01`;

function getPayload(result) {
  return result.data || result;
}

function formatNumber(value) {
  return Number(value || 0).toLocaleString();
}

function formatDate(value) {
  if (!value) return "";
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function StatCard({ icon: Icon, label, value, description }) {
  return (
    <div className="report-stat-card">
      <div className="report-stat-icon">
        <Icon size={23} />
      </div>

      <div className="report-stat-content">
        <span>{label}</span>
        <strong>{formatNumber(value)}</strong>
        <small>{description}</small>
      </div>
    </div>
  );
}

function TrendSection({ title, items, emptyText }) {
  const maxValue = Math.max(
    1,
    ...items.map((item) => Number(item.total || 0))
  );

  return (
    <div className="report-panel">
      <div className="report-panel-heading">
        <div>
          <h3>{title}</h3>
          <p>Daily activity during the selected period</p>
        </div>
        <TrendingUp size={21} />
      </div>

      {!items.length ? (
        <div className="report-empty">{emptyText}</div>
      ) : (
        <div className="report-trend-list">
          {items.map((item) => {
            const percentage =
              (Number(item.total || 0) / maxValue) * 100;

            return (
              <div className="report-trend-row" key={item.report_date}>
                <span className="report-trend-date">
                  {formatDate(item.report_date)}
                </span>

                <div className="report-trend-track">
                  <div
                    className="report-trend-fill"
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <strong>{formatNumber(item.total)}</strong>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function Reports() {
  const navigate = useNavigate();

  const [admin, setAdmin] = useState(null);
  const [report, setReport] = useState(null);

  const [from, setFrom] = useState(monthStart);
  const [to, setTo] = useState(today);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadReports = useCallback(async (startDate, endDate) => {
    const response = await fetch(
      `${REPORTS_API}?from=${encodeURIComponent(startDate)}&to=${encodeURIComponent(endDate)}`,
      {
        credentials: "include",
        headers: { Accept: "application/json" },
      }
    );

    const result = await response.json();

    if (response.status === 401 || response.status === 403) {
      navigate("/admin/login", { replace: true });
      return;
    }

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Unable to load reports.");
    }

    setReport(getPayload(result));
  }, [navigate]);

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        const response = await fetch(SESSION_API, {
          credentials: "include",
          headers: { Accept: "application/json" },
        });

        const sessionData = await response.json();

        if (
          response.status === 401 ||
          response.status === 403 ||
          !sessionData.success
        ) {
          navigate("/admin/login", { replace: true });
          return;
        }

        if (!active) return;

        setAdmin(sessionData.admin);

        const reportResponse = await fetch(
          `${REPORTS_API}?from=${encodeURIComponent(monthStart)}&to=${encodeURIComponent(today)}`,
          {
            credentials: "include",
            headers: { Accept: "application/json" },
          }
        );

        const reportData = await reportResponse.json();

        if (
          reportResponse.status === 401 ||
          reportResponse.status === 403
        ) {
          navigate("/admin/login", { replace: true });
          return;
        }

        if (!reportResponse.ok || !reportData.success) {
          throw new Error(
            reportData.message || "Unable to load reports."
          );
        }

        if (active) {
          setReport(getPayload(reportData));
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    initialize();

    return () => {
      active = false;
    };
  }, [navigate]);

  const applyFilters = async () => {
    if (!from || !to || from > to) {
      setError("Please select a valid date range.");
      return;
    }

    setRefreshing(true);
    setError("");

    try {
      await loadReports(from, to);
    } catch (err) {
      setError(err.message || "Unable to load reports.");
    } finally {
      setRefreshing(false);
    }
  };

  const exportCSV = () => {
    if (!report) return;

    const users = report.users || {};
    const properties = report.properties || {};

    const rows = [
      ["LuckyCorp Administrative Report"],
      ["From", report.date_range?.from || from],
      ["To", report.date_range?.to || to],
      [],
      ["USER REGISTRATION"],
      ["Metric", "Total"],
      ["Total users", users.total_users],
      ["Registered agents", users.total_agents],
      ["Other users", users.other_users],
      [],
      ["PROPERTY LISTINGS"],
      ["Metric", "Total"],
      ["Total properties", properties.total_properties],
      ["Available", properties.available_properties],
      ["Pending", properties.pending_properties],
      ["Rejected", properties.rejected_properties],
      ["Sold", properties.sold_properties],
      ["Rented", properties.rented_properties],
      ["Draft", properties.draft_properties],
      [],
      ["DAILY USER REGISTRATIONS"],
      ["Date", "Registrations"],
      ...(report.user_trend || []).map((item) => [
        item.report_date,
        item.total,
      ]),
      [],
      ["DAILY PROPERTY LISTINGS"],
      ["Date", "Listings"],
      ...(report.property_trend || []).map((item) => [
        item.report_date,
        item.total,
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((cell) => {
            const value = String(cell ?? "");
            return `"${value.replace(/"/g, '""')}"`;
          })
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `LuckyCorp-Report-${from}-to-${to}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <AdminLayout admin={admin}>
        <div className="report-loading">Loading reports...</div>
      </AdminLayout>
    );
  }

  const users = report?.users || {};
  const properties = report?.properties || {};

  return (
    <AdminLayout admin={admin}>
      <div className="report-page">
        <div className="report-page-heading">
          <div>
            <h1>Reports & Analytics</h1>
            <p>Monitor registrations and property activity across LuckyCorp.</p>
          </div>

          <button
            className="report-export-button"
            onClick={exportCSV}
            disabled={!report}
          >
            <Download size={17} />
            Export CSV
          </button>
        </div>

        <div className="report-filter-panel">
          <div className="report-filter-title">
            <CalendarDays size={19} />
            <strong>Report date range</strong>
          </div>

          <div className="report-filter-controls">
            <label>
              From
              <input
                type="date"
                value={from}
                max={to || today}
                onChange={(e) => setFrom(e.target.value)}
              />
            </label>

            <label>
              To
              <input
                type="date"
                value={to}
                min={from}
                max={today}
                onChange={(e) => setTo(e.target.value)}
              />
            </label>

            <button
              onClick={applyFilters}
              disabled={refreshing}
              className="report-apply-button"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "report-spinning" : ""}
              />
              {refreshing ? "Loading..." : "Apply Filters"}
            </button>
          </div>
        </div>

        {error && (
          <div className="report-error">
            {error}
          </div>
        )}

        {report && (
          <>
            <div className="report-section-heading">
              <h2>Registration Overview</h2>
              <span>
                {formatDate(report.date_range?.from)} –{" "}
                {formatDate(report.date_range?.to)}
              </span>
            </div>

            <div className="report-stats-grid">
              <StatCard
                icon={Users}
                label="Total registrations"
                value={users.total_users}
                description="All registered users"
              />

              <StatCard
                icon={BriefcaseBusiness}
                label="Registered agents"
                value={users.total_agents}
                description="Agent accounts"
              />

              <StatCard
                icon={Users}
                label="Other users"
                value={users.other_users}
                description="Non-agent accounts"
              />
            </div>

            <div className="report-section-heading">
              <h2>Property Overview</h2>
              <span>Listings created in this period</span>
            </div>

            <div className="report-stats-grid">
              <StatCard
                icon={House}
                label="Total properties"
                value={properties.total_properties}
                description="All property listings"
              />

              <StatCard
                icon={CheckCircle}
                label="Available"
                value={properties.available_properties}
                description="Approved listings"
              />

              <StatCard
                icon={Clock}
                label="Pending"
                value={properties.pending_properties}
                description="Awaiting review"
              />

              <StatCard
                icon={XCircle}
                label="Rejected"
                value={properties.rejected_properties}
                description="Rejected listings"
              />
            </div>

            <div className="report-status-grid">
              <div>
                <span>Sold</span>
                <strong>{formatNumber(properties.sold_properties)}</strong>
              </div>
              <div>
                <span>Rented</span>
                <strong>{formatNumber(properties.rented_properties)}</strong>
              </div>
              <div>
                <span>Draft</span>
                <strong>{formatNumber(properties.draft_properties)}</strong>
              </div>
            </div>

            <div className="report-section-heading">
              <h2>Activity Trends</h2>
              <span>Daily breakdown</span>
            </div>

            <div className="report-trends-grid">
              <TrendSection
                title="User Registrations"
                items={report.user_trend || []}
                emptyText="No registrations found for this period."
              />

              <TrendSection
                title="Property Listings"
                items={report.property_trend || []}
                emptyText="No property listings found for this period."
              />
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
