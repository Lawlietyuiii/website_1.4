import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Boot() {
  return <div className="boot" role="status">Checking access…</div>;
}

// Wraps every page that needs an account. Sends visitors to /login and remembers where they were going.
export function RequireAuth() {
  const { user, checking } = useAuth();
  const location = useLocation();
  if (checking) return <Boot />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

// Login and sign-up pages: signed-in people go straight to the app instead.
export function GuestOnly({ children }) {
  const { user, checking } = useAuth();
  const location = useLocation();
  if (checking) return <Boot />;
  if (user) {
    const from = location.state?.from;
    const safe = typeof from === "string" && from.startsWith("/") && !from.startsWith("//");
    return <Navigate to={safe ? from : "/"} replace />;
  }
  return children;
}
