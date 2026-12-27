import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { AccessDeniedState, LoadingState } from "./StateFeedback";

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingState message="Checking your session..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <AccessDeniedState />;
  }

  return children;
}
