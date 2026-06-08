import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);         // usuario autenticado localmente
  const [cloudUser, setCloudUser] = useState(null); // usuario autenticado con GitHub
  const [loading, setLoading] = useState(true);

  // Al montar, revisar si hay sesión activa en sessionStorage
  useEffect(() => {
    const token = sessionStorage.getItem("wp_token");
    const email = sessionStorage.getItem("wp_email");
    const authType = sessionStorage.getItem("wp_auth_type");
    const ghUser = sessionStorage.getItem("wp_gh_user");

    if (token && email && authType === "local") {
      setUser({ email, token });
    }

    if (authType === "github" && ghUser) {
      try {
        setCloudUser(JSON.parse(ghUser));
      } catch {
        sessionStorage.clear();
      }
    }

    setLoading(false);
  }, []);

  // ── Login local ──────────────────────────────────────────
  function loginLocal(email, token) {
    sessionStorage.setItem("wp_token", token);
    sessionStorage.setItem("wp_email", email);
    sessionStorage.setItem("wp_auth_type", "local");
    setUser({ email, token });
  }

  // ── Login GitHub (cloud) ─────────────────────────────────
  function loginGitHub(userData) {
    sessionStorage.setItem("wp_auth_type", "github");
    sessionStorage.setItem("wp_gh_user", JSON.stringify(userData));
    setCloudUser(userData);
  }

  // ── Logout global ────────────────────────────────────────
  function logout() {
    sessionStorage.clear();
    setUser(null);
    setCloudUser(null);
  }

  const value = {
    user,
    cloudUser,
    loading,
    isAuthenticated: !!user,
    isCloudAuthenticated: !!cloudUser,
    loginLocal,
    loginGitHub,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
