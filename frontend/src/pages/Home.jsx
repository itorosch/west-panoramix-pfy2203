import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getGitHubAuthURL } from "../githubConfig";

const API = "http://localhost:4000";

// Ícono de GitHub en SVG
function GitHubIcon() {
  return (
    <svg className="github-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const { loginLocal } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function validate() {
    if (!form.email || !form.password) return "Todos los campos son obligatorios.";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) return "El formato del email no es válido.";
    return "";
  }

  async function handleLogin(e) {
    e.preventDefault();
    setError("");

    const validationError = validate();
    if (validationError) return setError(validationError);

    setLoading(true);
    try {
      const res = await fetch(`${API}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Credenciales incorrectas.");
      } else {
        loginLocal(data.email, data.token);
        navigate("/welcome");
      }
    } catch {
      setError("No se pudo conectar con el servidor. Asegúrate de que el backend esté corriendo.");
    } finally {
      setLoading(false);
    }
  }

  function handleGitHubLogin() {
    window.location.href = getGitHubAuthURL();
  }

  return (
    <div className="page">
      <div className="card animate-up">
        {/* Brand */}
        <div className="brand">
          <div className="brand-name">WEST</div>
          <div className="brand-sub">Panoramix · Productora de Eventos</div>
        </div>

        <h2 className="form-title">Iniciar sesión</h2>

        {error && (
          <div className="alert alert-error">
            <span>⚠</span> {error}
          </div>
        )}

        {/* Formulario login local */}
        <form onSubmit={handleLogin} noValidate>
          <div className="form-group">
            <label htmlFor="email">Correo electrónico</label>
            <input
              id="email"
              type="email"
              placeholder="tu@email.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Contraseña</label>
            <input
              id="password"
              type="password"
              placeholder="Tu contraseña"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              autoComplete="current-password"
            />
          </div>

          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? "Ingresando..." : "Ingresar"}
          </button>
        </form>

        {/* Divisor */}
        <div className="divider">o continúa con</div>

        {/* Botón GitHub OAuth */}
        <button className="btn btn-github" onClick={handleGitHubLogin}>
          <GitHubIcon />
          Ingresar con GitHub
        </button>

        <p className="link-text">
          ¿No tienes cuenta?{" "}
          <button onClick={() => navigate("/register")}>Regístrate</button>
        </p>
      </div>
    </div>
  );
}
