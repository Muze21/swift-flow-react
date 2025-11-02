import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { ReactNode } from "react";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: string[];
}

export const ProtectedRoute = ({ children, allowedRoles = [] }: ProtectedRouteProps) => {
  const { user, loading } = useAuth();

  // 🔥 TAMBAH DEBUG DI SINI
  console.log("🛡️ ProtectedRoute Debug:");
  console.log("User:", user);
  console.log("User role:", user?.role);
  console.log("Allowed roles:", allowedRoles);
  console.log("Has access:", allowedRoles.includes(user?.role));
  console.log("Loading:", loading);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    console.log("❌ No user, redirect to login");
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    console.log("❌ Role not allowed, redirect to unauthorized");
    return <Navigate to="/unauthorized" replace />;
  }

  console.log("✅ Access granted!");
  return <>{children}</>;
};