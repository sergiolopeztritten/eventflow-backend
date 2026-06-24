# EventFlow — Backend API

API REST para **EventFlow**, un gestor de eventos. Construida con Node.js + Express + MongoDB, con autenticación JWT, verificación por email y arquitectura en capas.

---

## Tecnologías

- **Node.js** + **Express**
- **MongoDB** + **Mongoose**
- **bcryptjs** — hash de contraseñas
- **jsonwebtoken** — autenticación JWT
- **nodemailer** — envío de emails
- **express-validator** — validación de inputs
- **dotenv** — variables de entorno

---

## Estructura del proyecto

```
src/
├─ config/          → conexión a MongoDB
├─ models/          → esquemas Mongoose (User, Category, Event)
├─ repositories/    → acceso a base de datos
├─ services/        → lógica de negocio
├─ controllers/     → manejo de req/res
├─ routes/          → Express Router
├─ middleware/      → auth JWT, validación, manejo de errores
└─ utils/           → helpers de JWT y email
```

---

## Instalación y configuración

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/eventflow-backend.git
cd eventflow-backend
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

```bash
cp .env.example .env
```

Editar `.env` con tus valores:

| Variable | Descripción |
|---|---|
| `PORT` | Puerto del servidor (default: 4000) |
| `MONGO_URI` | URI de conexión a MongoDB Atlas |
| `JWT_SECRET` | Clave secreta para firmar JWT |
| `JWT_EXPIRES_IN` | Duración del token (ej: `7d`) |
| `EMAIL_HOST` | Host SMTP (ej: `smtp.gmail.com`) |
| `EMAIL_PORT` | Puerto SMTP (ej: `587`) |
| `EMAIL_USER` | Dirección de email del remitente |
| `EMAIL_PASS` | Contraseña de app (Gmail App Password) |
| `FRONTEND_URL` | URL del frontend (para links en emails y CORS) |

### 4. Ejecutar

```bash
# Desarrollo (con nodemon)
npm run dev

# Producción
npm start (usa src/server.js como entry point)
```

---

## Endpoints

Base URL: `http://localhost:4000/api`

Las rutas marcadas con 🔒 requieren header: `Authorization: Bearer <token>`

---

### Auth — `/api/auth`

#### `POST /api/auth/register`
Registra un nuevo usuario. Envía email de verificación.

**Body:**
```json
{
  "name": "Juan García",
  "email": "juan@example.com",
  "password": "secreto123"
}
```

**Respuesta 201:**
```json
{
  "success": true,
  "message": "Registro exitoso. Revisá tu email para verificar tu cuenta.",
  "data": { "id": "...", "name": "Juan García", "email": "juan@example.com" }
}
```

---

#### `GET /api/auth/verify-email?token=<token>`
Verifica la cuenta usando el token recibido por email.

**Respuesta 200:**
```json
{ "success": true, "message": "Cuenta verificada exitosamente" }
```

---

#### `POST /api/auth/login`
Inicia sesión y devuelve un JWT.

**Body:**
```json
{ "email": "juan@example.com", "password": "secreto123" }
```

**Respuesta 200:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGci...",
    "user": { "id": "...", "name": "Juan García", "email": "juan@example.com" }
  }
}
```

---

#### 🔒 `GET /api/auth/profile`
Devuelve los datos del usuario autenticado.

---

### Categorías — `/api/categories`

#### `GET /api/categories`
Lista todas las categorías (público).

#### `GET /api/categories/:id`
Detalle de una categoría (público).

#### 🔒 `POST /api/categories`
Crea una categoría.

**Body:**
```json
{
  "name": "Tecnología",
  "description": "Eventos de tecnología e innovación",
  "color": "#3B82F6"
}
```

#### 🔒 `PUT /api/categories/:id`
Edita una categoría (solo el creador).

**Body:** cualquier subconjunto de `name`, `description`, `color`.

#### 🔒 `DELETE /api/categories/:id`
Elimina una categoría (solo el creador, sin eventos asociados).

---

### Eventos — `/api/events`

#### `GET /api/events`
Lista eventos paginados (público). Query params opcionales:

| Param | Tipo | Descripción |
|---|---|---|
| `status` | string | `draft` / `published` / `cancelled` / `finished` |
| `category` | ObjectId | Filtrar por categoría |
| `organizer` | ObjectId | Filtrar por organizador |
| `search` | string | Búsqueda por título |
| `page` | number | Página (default: 1) |
| `limit` | number | Resultados por página (default: 10) |

**Respuesta 200:**
```json
{
  "success": true,
  "data": {
    "events": [...],
    "total": 42,
    "page": 1,
    "limit": 10
  }
}
```

#### `GET /api/events/:id`
Detalle de un evento (público).

#### 🔒 `POST /api/events`
Crea un evento.

**Body:**
```json
{
  "title": "ReactConf 2025",
  "description": "Conferencia sobre React y ecosistema frontend",
  "date": "2025-09-15T09:00:00.000Z",
  "endDate": "2025-09-15T18:00:00.000Z",
  "location": "Centro de Convenciones, Buenos Aires",
  "capacity": 300,
  "isPublic": true,
  "status": "published",
  "categoryId": "<ObjectId de categoría>"
}
```

#### 🔒 `PUT /api/events/:id`
Edita un evento (solo el organizador). Body: subconjunto de los campos del POST.

#### 🔒 `DELETE /api/events/:id`
Elimina un evento (solo el organizador).

---

### Health check

#### `GET /api/health`
```json
{ "success": true, "message": "EventFlow API corriendo", "timestamp": "..." }
```

---

## Credenciales de prueba

```
Email:    test@eventflow.com
Password: test1234
```

*(cuenta con email ya verificado)*

---

## Despliegue

Recomendado: **Railway** o **Render**

1. Crear nuevo servicio web apuntando al repo
2. Configurar todas las variables de entorno del `.env.example`
3. El comando de inicio es `npm start (usa src/server.js como entry point)`

---

## Respuestas de error

Todas las respuestas de error siguen el formato:

```json
{
  "success": false,
  "message": "Descripción del error",
  "errors": [ { "field": "email", "message": "Email inválido" } ]
}
```

| Código | Significado |
|---|---|
| 400 | Bad Request (datos inválidos) |
| 401 | No autenticado |
| 403 | Sin permisos |
| 404 | Recurso no encontrado |
| 409 | Conflicto (duplicado) |
| 422 | Error de validación |
| 500 | Error interno del servidor |
