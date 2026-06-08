import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";

import Home from "./pages/Home";
import Register from "./pages/Register";
import Welcome from "./pages/Welcome";
import WelcomeCloud from "./pages/WelcomeCloud";
import GitHubCallback from "./pages/GitHubCallback";

// Ruta protegida: redirige al login si no hay sesión local
function ProtectedLocal({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

// Ruta protegida: redirige al login si no hay sesión cloud
function ProtectedCloud({ children }) {
  const { isCloudAuthenticated, loading } = useAuth();
  if (loading) return null;
  return isCloudAuthenticated ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Página principal / login */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Home />} />

      {/* Registro */}
      <Route path="/register" element={<Register />} />

      {/* Bienvenida autenticación local JWT */}
      <Route
        path="/welcome"
        element={
          <ProtectedLocal>
            <Welcome />
          </ProtectedLocal>
        }
      />

      {/* Callback de GitHub OAuth */}
      <Route path="/auth/github/callback" element={<GitHubCallback />} />

      {/* Bienvenida autenticación cloud GitHub */}
      <Route
        path="/welcome-cloud"
        element={
          <ProtectedCloud>
            <WelcomeCloud />
          </ProtectedCloud>
        }
      />

      {/* Ruta no encontrada */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
