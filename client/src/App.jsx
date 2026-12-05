import { Routes, Route } from "react-router-dom";
import { GuestOnly, RequireAuth } from "./components/RouteGuards";
import AppShell from "./components/AppShell";
import Login from "./components/pages/Login";
import Register from "./components/pages/Register";
import Dashboard from "./components/pages/Dashboard";
import Inventory from "./components/pages/Inventory";
import Suppliers from "./components/pages/Suppliers";
import StockMovements from "./components/pages/StockMovements";
import Reports from "./components/pages/Reports";
import Settings from "./components/pages/Settings";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
      <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />

      {/* Everything below needs an account */}
      <Route element={<RequireAuth />}>
        <Route element={<AppShell />}>
          <Route index element={<Dashboard />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/suppliers" element={<Suppliers />} />
          <Route path="/movements" element={<StockMovements />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<p className="empty">Page not found.</p>} />
        </Route>
      </Route>
    </Routes>
  );
}
