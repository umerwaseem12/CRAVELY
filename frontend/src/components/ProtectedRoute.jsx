import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Loader } from "./ui/Loader";

export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Loader label="Checking your session…" />;

  if (!user) {
    return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="page narrow">
        <div className="empty-state">
          <h3>You don&apos;t have access to this page</h3>
          <p>Sign in with a {roles.join(" or ").replaceAll("_", " ").toLowerCase()} account.</p>
        </div>
      </div>
    );
  }

  return children;
}
