import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { FullScreenLoader } from "@/components/ui/Loader";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const auth = useAuth();
  const location = useLocation();

  // Wait for the initial session + admin check to resolve.
  if (!auth.ready || auth.loading) {
    return <FullScreenLoader label="Verifying access" />;
  }

  if (!auth.session) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  if (!auth.isAdmin) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  return <>{children}</>;
}
