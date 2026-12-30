
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  House,
  BriefcaseBusiness,
  Flag,
  LogOut,
  ShieldCheck,
} from "lucide-react";

export default function AdminSidebar({ admin, onLogout }) {
  const links = [
    { label: "Overview", path: "/admin", icon: LayoutDashboard },
    { label: "Users", path: "/admin/users", icon: Users },
    { label: "Properties", path: "/admin/properties", icon: House },
    { label: "Agents", path: "/admin/agents", icon: BriefcaseBusiness },
    { label: "Reports", path: "/admin/reports", icon: Flag },
  ];

  return (
    <aside className="admin-sidebar">
      <div className="admin-brand">
        <div className="admin-brand-icon">
          <ShieldCheck size={23} />
        </div>
        <div>
          <strong>LuckyCorp</strong>
          <span>ADMIN PORTAL</span>
        </div>
      </div>

      <div className="admin-nav-label">MAIN MENU</div>

      <nav className="admin-nav">
        {links.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/admin"}
            className={({ isActive }) =>
              `admin-nav-link ${isActive ? "active" : ""}`
            }
          >
            <Icon size={19} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="admin-sidebar-bottom">
        <div className="admin-profile">
          <div className="admin-avatar">
            {(admin?.name || admin?.first_name || "A")
              .charAt(0)
              .toUpperCase()}
          </div>
          <div className="admin-profile-info">
            <strong>{admin?.name || admin?.first_name || "Administrator"}</strong>
            <span>Administrator</span>
          </div>
        </div>

        <button
          type="button"
          className="admin-logout"
          onClick={onLogout}
        >
          <LogOut size={18} />
          <span>Log out</span>
        </button>
      </div>
    </aside>
  );
}
