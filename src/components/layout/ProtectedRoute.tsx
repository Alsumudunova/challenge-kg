import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import PageLoading from "../ui/PageLoading";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { firebaseUser, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoading />;
  if (!firebaseUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return <>{children}</>;
}

export function AdminRoute({ children }: { children: ReactNode }) {
  const { appUser, loading } = useAuth();

  if (loading) return <PageLoading />;
  if (!appUser || appUser.role !== "admin") {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}
