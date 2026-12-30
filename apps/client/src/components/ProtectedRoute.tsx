import { useSocketConnection } from "../hooks/useSocketConnection";
import { useAuth } from "../context/AuthContext";
import { Navigate, Outlet } from "react-router-dom";
import { type ReactNode } from "react";
import ActiveGameProvider from "../context/ActiveGameContext";

function SocketConnection({ children }: { children: ReactNode }) {
  useSocketConnection();
  return children;
}

export default function ProtectedRoute() {
  const { user, loading } = useAuth();

  if (loading) return <p>Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <SocketConnection>
      <ActiveGameProvider>
        <Outlet />
      </ActiveGameProvider>
    </SocketConnection>
  );
}
