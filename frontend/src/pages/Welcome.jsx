import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API = "http://localhost:4000";

export default function Welcome() {
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useAuth();

  // Redirigir si no hay sesión activa
  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
    }
  }, [isAuthenticated, navigate]);

  async function handleLogout() {
    // Notificar al backend
    const token = sessionStorage.getItem("wp_token");
    try {
      await fetch(`${API}/api/logout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
    } catch {
      // Aunque falle la petición, cerramos sesión de igual manera
    }

    logout();
    navigate("/login");
  }

  if (!user) return null;

  return (
    <div className="welcome-page">
      {/* Badge de tipo de sesión */}
      <div className="welcome-badge animate-fade">
        <span>●</span> Sesión local activa
      </div>

      {/* Título de bienvenida */}
      <h1 className="welcome-title animate-up delay-1">
        BIENVENIDO
      </h1>

      <p className="welcome-email animate-up delay-2">
        Ingresaste como <strong>{user.email}</strong>
      </p>

      <p className="welcome-meta animate-up delay-2">
        Autenticación via <span>JWT local</span> · West Panoramix
      </p>

      {/* Acciones */}
      <div className="welcome-actions animate-up delay-3">
        <button className="btn btn-danger" onClick={handleLogout}>
          Cerrar sesión
        </button>
      </div>
    </div>
  );
}
