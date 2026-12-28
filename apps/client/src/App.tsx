import { Routes, Route, Navigate } from "react-router-dom";
import { lazy, Suspense, type ReactNode } from "react";
import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

const SignUpPage = lazy(() => import("./pages/SignUpPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const PracticePage = lazy(() => import("./pages/PracticePage"));
const HomePage = lazy(() => import("./pages/HomePage"));
const GameRoute = lazy(() => import("./pages/GameRoute"));

function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) return <p>Loading...</p>;
  if (user) return <Navigate to="/home" replace />;

  return children;
}

function App() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <Routes>
        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <LoginPage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/signup"
          element={
            <PublicOnlyRoute>
              <SignUpPage />
            </PublicOnlyRoute>
          }
        />
        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/practice" element={<PracticePage />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/games/:gameId" element={<GameRoute />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default App;
