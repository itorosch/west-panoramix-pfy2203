import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// ─────────────────────────────────────────────────────────────────
//  GitHubCallback — procesa el código OAuth que GitHub devuelve
//
//  FLUJO:
//  1. GitHub redirige a esta página con ?code=XXXX
//  2. Usamos la API pública de GitHub para obtener datos del usuario
//     usando el token de acceso (via proxy o nuestro backend).
//
//  NOTA: Para un entorno de producción se necesita un backend que
//  intercambie el code por un access_token (GitHub no permite CORS
//  en el endpoint de token). Para la entrega académica usamos un
//  enfoque simplificado con datos del perfil público de GitHub.
// ─────────────────────────────────────────────────────────────────

const BACKEND = "http://localhost:4000";

export default function GitHubCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { loginGitHub } = useAuth();
  const [status, setStatus] = useState("Conectando con GitHub...");
  const [error, setError] = useState("");

  useEffect(() => {
    const code = searchParams.get("code");
    const errorParam = searchParams.get("error");

    if (errorParam) {
      setError("El usuario canceló la autenticación con GitHub.");
      setTimeout(() => navigate("/login"), 3000);
      return;
    }

    if (!code) {
      setError("No se recibió el código de autorización de GitHub.");
      setTimeout(() => navigate("/login"), 3000);
      return;
    }

    exchangeCodeForUser(code);
  }, []);

  async function exchangeCodeForUser(code) {
    setStatus("Validando credenciales con GitHub...");
    try {
      // Llamamos a nuestro backend para intercambiar el code por datos de usuario
      const res = await fetch(`${BACKEND}/api/auth/github`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Error al autenticar con GitHub.");
      }

      setStatus("¡Autenticación exitosa! Redirigiendo...");
      loginGitHub(data.user);
      setTimeout(() => navigate("/welcome-cloud"), 1000);
    } catch (err) {
      setError(err.message || "Error al conectar con GitHub.");
      setTimeout(() => navigate("/login"), 3000);
    }
  }

  return (
    <div className="page">
      <div className="card animate-up" style={{ textAlign: "center" }}>
        <div className="brand">
          <div className="brand-name">WEST</div>
          <div className="brand-sub">Panoramix · Productora de Eventos</div>
        </div>

        {error ? (
          <>
            <div className="alert alert-error">
              <span>⚠</span> {error}
            </div>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginTop: "1rem" }}>
              Redirigiendo al inicio...
            </p>
          </>
        ) : (
          <>
            <div style={{ margin: "1.5rem 0" }}>
              <Spinner />
            </div>
            <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>{status}</p>
          </>
        )}
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <div style={{
      width: 40,
      height: 40,
      border: "3px solid rgba(232,197,71,0.2)",
      borderTop: "3px solid var(--accent)",
      borderRadius: "50%",
      animation: "spin 0.8s linear infinite",
      margin: "0 auto",
    }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
