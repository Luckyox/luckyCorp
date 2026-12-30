
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import { ADMIN_API } from "../config/api";


const LOGOUT_API =
   `${ADMIN_API}/admin-logout.php`;

export default function AdminLayout({ admin, children }) {
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError("");

    try {
      const response = await fetch(LOGOUT_API, {
        method: "POST",
        credentials: "include",
        headers: { Accept: "application/json" },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to log out.");
      }

      navigate("/admin/login", { replace: true });
    } catch (error) {
      setLogoutError(error.message || "Logout failed. Please try again.");
      setLoggingOut(false);
    }
  };

  return (
    <div className="admin-shell">
      <AdminSidebar admin={admin} onLogout={handleLogout} />

      <main className="admin-main">
        {logoutError && (
          <div className="admin-error-message">{logoutError}</div>
        )}
        {children}
      </main>
    </div>
  );
}
