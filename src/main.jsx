import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Properties from "./Admin/pages/properties.jsx";
import AgentDashboard from "./Agentfile.jsx";
import AgentProfile from "./AgentProfile.jsx";
import PropertyDetails from "./Viewmore.jsx";
import App from "./App.jsx";
import Sign from "./signin.jsx";
import Agents from "./Agents.jsx";
import AdminLogin from "./Admin/AdminLogin.jsx";
import AdminRegister from "./Admin/AdminRegister.jsx";
import AdminDashboard from "./Admin/AdminDashboard.jsx";
import Users from "./Admin/pages/users.jsx";
import "./index.css";
import "./signinstyles.css";
import "./viewmore.css";
import "./Agents.css";
import "./AgentProfile.css";
import "./Admin/pages/users.css";
import PropertyView from "./Admin/pages/PropertyDetails.jsx";
import AgentsAdmin from "./Admin/pages/Agents.jsx";
import Reports from "./Admin/pages/Reports.jsx";
import Settings from "./Settings";
import ResetPassword from "./ResetPassword";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        {/* Public pages */}
        <Route path="/" element={<App />} />
        <Route path="/signin" element={<Sign />} />
        <Route path="/agent" element={<AgentDashboard />} />
        <Route path="/agents" element={<Agents />} />
        <Route path="/agents/:id" element={<AgentProfile />} />
        <Route path="/property/:id" element={<PropertyDetails />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Admin pages */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/register" element={<AdminRegister />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/users" element={<Users />} />
        <Route path="/admin/properties" element={<Properties />} />
        <Route path="/admin/properties/:id" element={<PropertyView />} />
        <Route path="/admin/agents" element={<AgentsAdmin />} />
        <Route path="/admin/reports" element={<Reports />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
);
