import { Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/pages/Dashboard";
import Inventory from "./components/pages/Inventory";
import Suppliers from "./components/pages/Suppliers";
import StockMovements from "./components/pages/StockMovements";
import Reports from "./components/pages/Reports";
import Settings from "./components/pages/Settings";

export default function App() {
  return (
    <div className="shell">
      <Sidebar />
      <main className="main">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/suppliers" element={<Suppliers />} />
          <Route path="/movements" element={<StockMovements />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
    </div>
  );
}
