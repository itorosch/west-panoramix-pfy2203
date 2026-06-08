require("dotenv").config();
const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const fs = require("fs");
const path = require("path");
const fetch = require("node-fetch");

const app = express();
const PORT = 4000;
const SECRET = "west-panoramix-secret-key-2024";
const USERS_FILE = path.join(__dirname, "users.json");

// ── Middlewares ──────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Helpers ──────────────────────────────────────────────────
function readUsers() {
  try {
    const data = fs.readFileSync(USERS_FILE, "utf-8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

function writeUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

// ── Rutas ────────────────────────────────────────────────────

// POST /api/register
app.post("/api/register", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email y contraseña son requeridos." });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: "Formato de email inválido." });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: "La contraseña debe tener al menos 6 caracteres." });
  }

  const users = readUsers();
  const exists = users.find((u) => u.email === email);
  if (exists) {
    return res.status(409).json({ error: "El email ya está registrado." });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = { id: Date.now(), email, password: hashedPassword };
  users.push(newUser);
  writeUsers(users);

  const token = jwt.sign({ id: newUser.id, email: newUser.email }, SECRET, {
    expiresIn: "2h",
  });

  return res.status(201).json({ message: "Registro exitoso.", token });
});

// POST /api/login
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email y contraseña son requeridos." });
  }

  const users = readUsers();
  const user = users.find((u) => u.email === email);

  if (!user) {
    return res.status(401).json({ error: "Credenciales incorrectas." });
  }

  const validPassword = await bcrypt.compare(password, user.password);
  if (!validPassword) {
    return res.status(401).json({ error: "Credenciales incorrectas." });
  }

  const token = jwt.sign({ id: user.id, email: user.email }, SECRET, {
    expiresIn: "2h",
  });

  return res.status(200).json({ message: "Login exitoso.", token, email: user.email });
});

// POST /api/logout
app.post("/api/logout", (req, res) => {
  return res.status(200).json({ message: "Sesión cerrada correctamente." });
});

// POST /api/auth/github — intercambia el code OAuth por datos de usuario
app.post("/api/auth/github", async (req, res) => {
  const { code } = req.body;
  if (!code) return res.status(400).json({ error: "Código OAuth no recibido." });

  try {
    // 1. Intercambiar code por access_token con GitHub
    const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
      }),
    });

    const tokenData = await tokenRes.json();

    if (tokenData.error) {
      return res.status(401).json({ error: "No se pudo obtener el token de GitHub." });
    }

    const accessToken = tokenData.access_token;

    // 2. Obtener datos del usuario desde GitHub API
    const userRes = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/vnd.github+json",
      },
    });

    const userData = await userRes.json();

    // 3. Obtener email si no está público
    let email = userData.email;
    if (!email) {
      const emailRes = await fetch("https://api.github.com/user/emails", {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/vnd.github+json",
        },
      });
      const emails = await emailRes.json();
      const primary = Array.isArray(emails)
        ? emails.find((e) => e.primary && e.verified)
        : null;
      email = primary ? primary.email : userData.login + "@users.noreply.github.com";
    }

    return res.status(200).json({
      user: {
        login: userData.login,
        name: userData.name,
        email,
        avatar_url: userData.avatar_url,
        bio: userData.bio,
      },
    });
  } catch (err) {
    console.error("Error GitHub OAuth:", err);
    return res.status(500).json({ error: "Error interno al procesar la autenticación de GitHub." });
  }
});

// GET /api/me  (ruta protegida de ejemplo)
app.get("/api/me", (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "No autorizado." });

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, SECRET);
    return res.status(200).json({ email: decoded.email });
  } catch {
    return res.status(401).json({ error: "Token inválido o expirado." });
  }
});

// ── Inicio ───────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Backend West Panoramix corriendo en http://localhost:${PORT}`);
});
