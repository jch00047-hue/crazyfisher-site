import { Navigate } from "react-router-dom";
import { getAccessToken } from "@/lib/api";

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const token = getAccessToken();
  if (!token) return <Navigate to="/admin/login" replace />;
  return <>{children}</>;
}
