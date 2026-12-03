import { NavLink } from "react-router-dom";
import { useSettings } from "../context/SettingsContext";

const links = [
  { to: "/", label: "Dashboard", end: true },
  { to: "/inventory", label: "Inventory" },
  { to: "/suppliers", label: "Suppliers" },
  { to: "/movements", label: "Stock movements" },
  { to: "/reports", label: "Reports" },
  { to: "/settings", label: "Settings" },
];

export default function Sidebar() {
  const { settings } = useSettings();
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true">S</span>
        <span className="brand-name">StockRoom</span>
      </div>
      <nav aria-label="Main">
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.end}
            className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            {l.label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-foot">
        <strong>{settings.managerName || "Manager"}</strong>
        <span>{settings.managerRole}</span>
      </div>
    </aside>
  );
}
