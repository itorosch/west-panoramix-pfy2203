// ─────────────────────────────────────────────────────────────────
//  GitHub OAuth — Configuración
//  
//  INSTRUCCIONES PARA CONFIGURAR:
//  1. Ve a https://github.com/settings/developers
//  2. Haz clic en "New OAuth App"
//  3. Completa:
//       Application name: West Panoramix
//       Homepage URL: http://localhost:3000
//       Authorization callback URL: http://localhost:3000/auth/github/callback
//  4. Haz clic en "Register application"
//  5. Copia el "Client ID" y pégalo abajo en GITHUB_CLIENT_ID
//  6. En el archivo .env crea: VITE_GITHUB_CLIENT_ID=tu_client_id
// ─────────────────────────────────────────────────────────────────

export const GITHUB_CLIENT_ID = import.meta.env.VITE_GITHUB_CLIENT_ID || "TU_CLIENT_ID_AQUI";

export const GITHUB_REDIRECT_URI = "http://localhost:3000/auth/github/callback";

export const GITHUB_SCOPE = "read:user user:email";

// URL para iniciar el flujo OAuth con GitHub
export function getGitHubAuthURL() {
  const params = new URLSearchParams({
    client_id: GITHUB_CLIENT_ID,
    redirect_uri: GITHUB_REDIRECT_URI,
    scope: GITHUB_SCOPE,
  });
  return `https://github.com/login/oauth/authorize?${params.toString()}`;
}
