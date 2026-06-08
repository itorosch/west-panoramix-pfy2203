# West Panoramix — PFY2203

**Ignacio Toro · Desarrollo Frontend III · Semana 3**

Sistema de autenticación para la productora internacional de eventos **West Panoramix**. Implementa autenticación local con JWT y autenticación en la nube mediante GitHub OAuth.

---

## 🏗️ Estructura del proyecto

```
west-panoramix/
├── backend/          ← Servidor Node.js + Express + JWT
│   ├── server.js
│   ├── users.json    ← Base de datos local de usuarios
│   ├── .env.example
│   └── package.json
└── frontend/         ← Aplicación React + Vite
    ├── src/
    │   ├── pages/
    │   │   ├── Home.jsx           ← Login local + botón GitHub OAuth
    │   │   ├── Register.jsx       ← Registro de usuarios
    │   │   ├── Welcome.jsx        ← Bienvenida (sesión local JWT)
    │   │   ├── WelcomeCloud.jsx   ← Bienvenida (sesión GitHub)
    │   │   └── GitHubCallback.jsx ← Procesa el redirect de GitHub
    │   ├── context/
    │   │   └── AuthContext.jsx    ← Estado global de autenticación
    │   ├── githubConfig.js        ← Configuración GitHub OAuth
    │   ├── App.jsx                ← Rutas y providers
    │   ├── main.jsx
    │   └── index.css
    ├── .env.example
    └── package.json
```

---

## ⚙️ Configuración de GitHub OAuth

Antes de ejecutar el proyecto debes registrar una OAuth App en GitHub:

1. Ve a [https://github.com/settings/developers](https://github.com/settings/developers)
2. Haz clic en **"New OAuth App"**
3. Completa el formulario:
   - **Application name:** `West Panoramix`
   - **Homepage URL:** `http://localhost:3000`
   - **Authorization callback URL:** `http://localhost:3000/auth/github/callback`
4. Haz clic en **"Register application"**
5. Copia el **Client ID** y genera un **Client Secret**

---

## 🚀 Instalación y ejecución

### Backend

```bash
cd backend

# 1. Instalar dependencias
npm install

# 2. Crear archivo .env (copiar desde .env.example)
cp .env.example .env

# 3. Editar .env y completar con tus credenciales de GitHub OAuth:
#    GITHUB_CLIENT_ID=tu_client_id
#    GITHUB_CLIENT_SECRET=tu_client_secret

# 4. Iniciar el servidor
npm start
# El backend correrá en http://localhost:4000
```

### Frontend

```bash
cd frontend

# 1. Instalar dependencias
npm install

# 2. Crear archivo .env (copiar desde .env.example)
cp .env.example .env

# 3. Editar .env y completar con tu Client ID de GitHub:
#    VITE_GITHUB_CLIENT_ID=tu_client_id

# 4. Iniciar la aplicación
npm run dev
# La app correrá en http://localhost:3000
```

---

## 🔐 Funcionalidades

### Autenticación Local (JWT)
| Función | Descripción |
|---|---|
| **Registro** | Crea cuenta con email y contraseña (mín. 6 caracteres) |
| **Login** | Valida credenciales contra backend Node.js |
| **Token JWT** | Se almacena en `sessionStorage` |
| **Ruta protegida** | `/welcome` solo accesible con sesión activa |
| **Logout** | Elimina token y redirige al login |

### Autenticación en la Nube (GitHub OAuth)
| Función | Descripción |
|---|---|
| **Login con GitHub** | Redirige al flujo OAuth de GitHub |
| **Callback** | Procesa el código de autorización |
| **Perfil** | Muestra nombre, email y avatar del usuario |
| **Ruta protegida** | `/welcome-cloud` solo accesible con sesión GitHub |
| **Logout** | Elimina todos los datos de sesión y redirige al inicio |

---

## 🛠️ Tecnologías

**Backend**
- Node.js + Express.js
- JSON Web Token (JWT)
- bcryptjs (hash de contraseñas)
- dotenv

**Frontend**
- React 18 + Vite
- React Router DOM v6
- Context API (estado global de sesión)
- CSS personalizado (sin frameworks externos)

---

## 📡 Endpoints del Backend

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/api/register` | Registrar nuevo usuario |
| `POST` | `/api/login` | Iniciar sesión local |
| `POST` | `/api/logout` | Cerrar sesión |
| `POST` | `/api/auth/github` | Intercambiar código OAuth de GitHub |
| `GET` | `/api/me` | Obtener datos del usuario autenticado |
