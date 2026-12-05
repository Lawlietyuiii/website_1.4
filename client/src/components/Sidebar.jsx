import { NavLink } from "react-router-dom";
import { useSettings } from "../context/SettingsContext";
import { useAuth } from "../context/AuthContext";
import { NAV } from "../lib/nav";

const initials = (name = "") =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || "").join("") || "?";

export default function Sidebar() {
  const { settings } = useSettings();
  const { user, logout } = useAuth();
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true">S</span>
        <span className="brand-text">
          <span className="brand-name">StockRoom</span>
          <span className="brand-sub">{settings.storeName || "Inventory control"}</span>
        </span>
      </div>
      <div className="tape" aria-hidden="true" />
      <nav aria-label="Main">
        {NAV.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.end}
            className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            <span className="nav-code" aria-hidden="true">{l.code}</span>
            <span>{l.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-foot">
        <div className="user">
          <span className="avatar" aria-hidden="true">{initials(user?.name)}</span>
          <span className="user-meta">
            <strong>{user?.name}</strong>
            <span>{user?.email}</span>
          </span>
        </div>
        <button type="button" className="btn btn-ghost btn-block" onClick={logout}>Log out</button>
      </div>
    </aside>
  );
}
