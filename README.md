# Backend de Gestión de Personal · Microservicios, OAuth 2.0 y reportes PDF

Backend en **Node.js + Express** con arquitectura de **microservicios** para administrar el
personal de una organización. Los usuarios inician sesión con **correo** (verificación con
EmailJS), **Google** o **Facebook** (OAuth 2.0). Los datos se gestionan por una API REST
protegida con **JWT** y se exportan a **PDF**.

> SENA · Tecnólogo en Análisis y Desarrollo de Software · Fichas 3406204 y 3406211

---

## 1. Arquitectura

```
Cliente (React Native / Postman)
        │  HTTPS + JWT
        ▼
┌──────────────────┐   firma JWT   ┌──────────────────────┐   HTTPS + JWT   ┌──────────────────┐
│ srv-autenticacion│──────────────▶│     srv-gestion      │◀────────────────│   srv-reportes   │
│  puerto 3001     │               │  puerto 3000         │                 │  puerto 3002     │
│ auth / OAuth     │               │ personas, teléfonos  │                 │ genera PDF       │
└────────┬─────────┘               └──────────┬───────────┘                 └──────────────────┘
         │ PostgreSQL (supabase)               │ PostgreSQL (supabase)
   esquema authentication              esquema personal_management
         │
   Google / Facebook / EmailJS (externos)
```

- Cada servicio es independiente, con su propio `package.json`, variables de entorno y `npm start`.
- Los tres comparten el mismo `JWT_SECRET`: uno firma y los otros verifican.
- Ningún servicio consulta las tablas de otro. **Reportes** obtiene los datos por HTTPS desde
  **Gestión** reenviando el token del usuario.
- Organización por capas: `routes → middleware → controllers → services → models/repositories`.

## 2. Ramas y despliegue

| Rama | Contenido | Despliegue | Plataforma | URL pública |
|------|-----------|------------|------------|-------------|
| `main` | README, `parametrization/`, `postman/`, `docs/` | No | — | — |
| `srv-autenticacion` | Microservicio de autenticación | Sí | Render | https://srv-autenticacion-ep8y.onrender.com |
| `srv-gestion` | Microservicio de gestión de personal | Sí | Render | https://srv-gestion-0esn.onrender.com |
| `srv-reportes` | Microservicio de reportes | Sí | Render | https://srv-reportes-bjwk.onrender.com |

Cada rama de servicio contiene su `package.json` en la raíz, `.env.example`, `.gitignore` y `src/`.
Las ramas de servicio **no** se fusionan entre sí ni en `main`.

### Despliegue en Render
1. Crear un *Web Service* por cada rama de servicio.
2. Build command: `npm install`. Start command: `npm start`.
3. Configurar las variables de entorno del panel (ver `.env.example` de cada rama).
4. Copiar la URL pública HTTPS resultante.

### Despliegue en Vercel
1. Crear un proyecto por rama; en *Settings → Environments → Production → Branch Tracking*
   seleccionar la rama del servicio.
2. Configurar las variables de entorno en el panel.
3. En Vercel use el *pooler* de Supabase en modo *transaction* (puerto `6543`) con `{ prepare: false }`.

### Instalación local
```bash
git checkout srv-autenticacion && npm install && npm start   # puerto 3001
git checkout srv-gestion      && npm install && npm start   # puerto 3000
git checkout srv-reportes     && npm install && npm start   # puerto 3002
```
Copiar `.env.example` a `.env` y completar los valores.

## 3. Variables de entorno (resumen)

**srv-autenticacion**
```
PORT=3001
DATABASE_URL=postgresql://...
JWT_SECRET=cadena-larga-compartida
JWT_EXPIRES_IN=2h
APP_REDIRECT_URL=https://srv-autenticacion-ep8y.onrender.com/api/auth/oauth/resultado
AUTH_PUBLIC_URL=https://srv-autenticacion-ep8y.onrender.com
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_CALLBACK_URL=https://srv-autenticacion-ep8y.onrender.com/api/auth/google/callback
FACEBOOK_APP_ID=...
FACEBOOK_APP_SECRET=...
FACEBOOK_CALLBACK_URL=https://srv-autenticacion-ep8y.onrender.com/api/auth/facebook/callback
EMAILJS_SERVICE_ID=...
EMAILJS_TEMPLATE_ID=...
EMAILJS_PUBLIC_KEY=...
EMAILJS_PRIVATE_KEY=...
CORS_ORIGIN=*
```

**srv-gestion**
```
PORT=3000
DATABASE_URL=postgresql://...
JWT_SECRET=cadena-larga-compartida
CORS_ORIGIN=*
```

**srv-reportes**
```
PORT=3002
JWT_SECRET=cadena-larga-compartida
GESTION_URL=https://srv-gestion-0esn.onrender.com
CORS_ORIGIN=*
```

## 4. Configuración de proveedores

### Google
1. Google Cloud Console → *APIs & Services → Credentials → OAuth client ID (Web)*.
2. URI de redirección autorizada: `https://srv-autenticacion-ep8y.onrender.com/api/auth/google/callback`.
3. En *OAuth consent screen* agregar el correo de prueba como *test user*.
4. Scopes: `openid email profile`.

### Facebook
1. Meta for Developers → *Create App* → *Facebook Login*.
2. *Valid OAuth Redirect URIs*: `https://srv-autenticacion-ep8y.onrender.com/api/auth/facebook/callback`.
3. En modo desarrollo solo ingresan cuentas con rol en la app. Scopes: `email public_profile`.

### EmailJS
1. Conectar un servicio de correo (Gmail) y crear una plantilla.
2. La plantilla usa `{{to_email}}` en *To Email* y `{{codigo}}` / `{{nombre}}` en el cuerpo.
3. *Account → Security*: activar peticiones de apps que no son navegador (API access).
4. Variables: `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY`.

## 5. Endpoints

Formato de error uniforme en los tres servicios:
```json
{ "error": "mensaje", "detalles": [] }
```

### Autenticación (`srv-autenticacion`)
| Método | Ruta | Entrada | Resultado |
|--------|------|---------|-----------|
| POST | `/api/auth/registro` | `correo`, `password`, `nombre` | `201`, envía verificación; `409` si existe |
| POST | `/api/auth/verificar` | `correo`, `codigo` | `200`; `400` inválido/usado/vencido |
| GET | `/api/auth/verificar` | `token` (enlace) | `200`; `400` inválido/usado/vencido |
| POST | `/api/auth/reenviar-verificacion` | `correo` | `200` |
| POST | `/api/auth/login` | `correo`, `password` | `200` token; `401`; `403` sin verificar |
| GET | `/api/auth/google` | — | redirección a Google |
| GET | `/api/auth/google/callback` | — | redirección con código de un solo uso |
| GET | `/api/auth/facebook` | — | redirección a Facebook |
| GET | `/api/auth/facebook/callback` | — | redirección con código de un solo uso |
| POST | `/api/auth/oauth/token` | `codigo` | `200` token; `401` inválido/usado/vencido |
| GET | `/api/auth/oauth/resultado` | `codigo` | página HTML con el código |
| GET | `/api/auth/perfil` | token | `200` datos de la cuenta (sin datos sensibles) |

### Gestión de personal (`srv-gestion`, todas con token)
| Método | Ruta |
|--------|------|
| GET | `/api/usuarios` |
| GET | `/api/usuarios/:id` (incluye teléfonos y perfiles) |
| POST | `/api/usuarios` |
| PUT | `/api/usuarios/:id` |
| DELETE | `/api/usuarios/:id` (lógico) |
| GET | `/api/telefonos` |
| GET | `/api/telefonos/usuario/:usuarioId` |
| POST | `/api/telefonos` |
| PUT | `/api/telefonos/:id` |
| DELETE | `/api/telefonos/:id` |
| GET | `/api/redes-sociales` |
| POST | `/api/redes-sociales` |
| PUT | `/api/redes-sociales/:id` |
| DELETE | `/api/redes-sociales/:id` |
| GET | `/api/perfiles-sociales` |
| GET | `/api/perfiles-sociales/usuario/:usuarioId` |
| POST | `/api/perfiles-sociales` |
| PUT | `/api/perfiles-sociales/:redSocialId/:usuarioId` |
| DELETE | `/api/perfiles-sociales/:redSocialId/:usuarioId` |

### Reportes (`srv-reportes`, con token)
| Método | Ruta | Resultado |
|--------|------|-----------|
| GET | `/api/reportes/personas` | `application/pdf` adjunto; `401` sin token; `502/503` si Gestión falla |

## 6. Patrones de diseño implementados

| Patrón | Servicio | Archivo | Problema que resuelve | Justificación |
|--------|----------|---------|-----------------------|---------------|
| **Strategy** | autenticación | `src/strategies/*.js` | Distintos métodos de ingreso (correo, Google, Facebook) con el mismo contrato | Cada estrategia implementa `autenticar()`; el servicio no conoce los detalles de cada proveedor |
| **Factory Method** | autenticación | `src/strategies/strategy.factory.js` | Crear la estrategia correcta según el proveedor | Centraliza la construcción y permite agregar proveedores sin tocar el controlador |
| **Observer** | autenticación | `src/events/auth.events.js` | Enviar el correo de verificación al registrarse | `EventEmitter` emite `cuenta.registrada`; el listener envía el correo de forma desacoplada |
| **Repository** | autenticación y gestión | `src/repositories/*.js` | Aislar el SQL de la lógica de negocio | Los servicios no escriben SQL; los modelos consultan repositorios |
| **Facade** | reportes | `src/services/report.service.js` | Consultar, organizar y dibujar el PDF en una sola operación | `generarReporte()` oculta la obtención de datos y el dibujado |
| **Adapter** | reportes | `src/services/gestion.client.js` | Normalizar la respuesta de Gestión a un formato interno | Convierte la respuesta HTTP en un modelo manejable por el generador |
| **Chain of Responsibility** | gestión | `src/validators/validation.chain.js` | Encadenar validaciones antes de ejecutar una operación | Cada eslabón valida un aspecto y pasa al siguiente; responde `400` con el campo |

## 7. Paquete npm para el PDF

Se usa **`pdfkit`** (instalado con `npm install pdfkit`, declarado en `dependencies` de la
rama `srv-reportes`). Genera el PDF en memoria y se envía directamente en la respuesta, sin
guardar archivos en el servidor.

## 8. Scripts SQL y datos de ejemplo

- `parametrization/schema_authentication.sql` → esquema `authentication`.
- `parametrization/schema_personal_management.sql` → esquema `personal_management` con datos ficticios.

Ejecutar ambos en el SQL Editor de Supabase. La conexión debe usar el *pooler* y SSL.

## 9. Colección de Postman

`postman/collection.json` contiene variables `authUrl`, `gestionUrl`, `reportesUrl`, `token` y
`codigo`, con casos correctos y de error para los tres servicios.

## 10. Evidencias

En `docs/evidencias/` se almacenan las capturas de despliegue, correo de verificación,
ingreso con Google/Facebook, operaciones CRUD, errores controlados y el reporte. El PDF de
ejemplo está en `docs/reporte_ejemplo.pdf`.

## 11. Notas de seguridad

- Contraseñas con **bcrypt** (hash + sal). Nunca en texto plano.
- Códigos de verificación y de OAuth guardados como **hash** con vencimiento y un solo uso.
- `JWT` firmado con `HS256`; jamás viaja en la URL (se entrega un código de un solo uso).
- Secretos solo en variables de entorno (`.env` local, panel de la plataforma).
- Todas las consultas SQL usan parámetros.
- Respuestas sin contraseñas, hashes ni códigos.
