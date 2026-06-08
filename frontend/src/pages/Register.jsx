import { useState } from "react";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:4000";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  function validate() {
    if (!form.email || !form.password) return "Todos los campos son obligatorios.";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) return "El formato del email no es válido.";
    if (form.password.length < 6) return "La contraseña debe tener al menos 6 caracteres.";
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const validationError = validate();
    if (validationError) return setError(validationError);

    setLoading(true);
    try {
      const res = await fetch(`${API}/api/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Error al registrarse.");
      } else {
        setSuccess("¡Registro exitoso! Redirigiendo al login...");
        setTimeout(() => navigate("/login"), 1500);
      }
    } catch {
      setError("No se pudo conectar con el servidor. Asegúrate de que el backend esté corriendo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <div className="card animate-up">
        <div className="brand">
          <div className="brand-name">WEST</div>
          <div className="brand-sub">Panoramix · Productora de Eventos</div>
        </div>

        <h2 className="form-title">Crear cuenta</h2>

        {error && (
          <div className="alert alert-error">
            <span>⚠</span> {error}
          </div>
        )}
        {success && (
          <div className="alert alert-success">
            <span>✓</span> {success}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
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
              placeholder="Mínimo 6 caracteres"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              autoComplete="new-password"
            />
          </div>

          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? "Registrando..." : "Crear cuenta"}
          </button>
        </form>

        <p className="link-text">
          ¿Ya tienes cuenta?{" "}
          <button onClick={() => navigate("/login")}>Inicia sesión</button>
        </p>
      </div>
    </div>
  );
}
