import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { initials } from "../../lib/format";

export default function AdminShell({ title, hint, active = "blog", children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <div className="admin-portal">
      <aside className={`admin-sidebar ${sidebarOpen ? "is-open" : ""}`}>
        <div className="admin-brand">
          <Link to="/" className="logo" aria-label="CRAVELY home">
            CRA<span>VE</span>LY<span className="logo-dot">.</span>
          </Link>
          <span className="admin-brand-tag">Admin Panel</span>
        </div>

        <nav className="admin-nav" aria-label="Admin sections">
          <span className="admin-nav-label">Manage</span>
          <Link to="/admin" className={`admin-nav-item ${active === "dashboard" ? "is-active" : ""}`}>
            <LayoutDashboard size={17} />
            <span>Dashboard</span>
          </Link>
          <Link
            to="/admin/blog"
            className={`admin-nav-item ${active === "blog" ? "is-active" : ""}`}
            onClick={() => setSidebarOpen(false)}
          >
            <FileText size={17} />
            <span>Blog</span>
          </Link>
        </nav>

        <div className="admin-sidebar-foot">
          <Link to="/" className="admin-side-link">
            <ExternalLink size={16} /> View store
          </Link>
          <button type="button" className="admin-side-link" onClick={handleLogout}>
            <LogOut size={16} /> Sign out
          </button>
          <div className="admin-user">
            <span className="avatar">{initials(user?.name || "Admin")}</span>
            <div>
              <strong>{user?.name || "Admin"}</strong>
              <span>{user?.email || ""}</span>
            </div>
          </div>
        </div>
      </aside>

      {sidebarOpen ? (
        <button
          type="button"
          className="admin-overlay"
          aria-label="Close menu"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      <div className="admin-main">
        <header className="admin-topbar">
          <button
            type="button"
            className="admin-menu-btn"
            aria-label="Toggle admin menu"
            onClick={() => setSidebarOpen((open) => !open)}
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="admin-topbar-title">
            <h1>{title}</h1>
            <p>{hint}</p>
          </div>
          <div className="admin-topbar-actions">
            <Link to="/" className="btn btn-ghost btn-sm admin-store-link">
              <ExternalLink size={14} /> View store
            </Link>
            <span className="badge success">
              <ShieldCheck size={14} /> ADMIN
            </span>
          </div>
        </header>
        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}
