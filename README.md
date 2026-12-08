# EduManage — Aplicación Web (`EduManage_WEB`)

Frontend web de la plataforma **EduManage**, construido con **React 19**, **TypeScript 6**, **Vite 8** y **Tailwind CSS 4**. Proporciona interfaces modulares y controladas por permisos para la gestión académica, administrativa, estudiantil y de analítica de riesgo escolar.

---

## Stack tecnológico

| Categoría | Tecnologías |
| :--- | :--- |
| **Core y Build** | React 19, TypeScript 6, Vite 8 |
| **Estilos e iconos** | Tailwind CSS 4 (`@tailwindcss/vite`), `lucide-react` |
| **Estado y enrutamiento** | Redux Toolkit, React Redux, React Router 7 (rutas con lazy loading) |
| **Formularios y validación** | Formik, Yup |
| **Comunicación y tiempo real** | Axios (interceptores JWT), `jwt-decode`, `socket.io-client` |
| **Fechas y calidad de código** | `fecha`, ESLint 10, TypeScript ESLint, Prettier |

---

## Roles y módulos funcionales

La navegación y las acciones disponibles se adaptan dinámicamente según los roles (`RECTOR`, `DIRECTOR`, `DECE`, `DOCENTE`, `ESTUDIANTE`, `REPRESENTANTE`) y los permisos asignados al usuario.

| Dominio (`src/features/`) | Funcionalidad principal |
| :--- | :--- |
| `dashboard` | Panel resumen adaptado al perfil del usuario |
| `institutions` | Años lectivos, niveles, subniveles, grados y secciones |
| `academic` | Asignaturas, configuraciones académicas, ofertas, periodos, tipos de periodo, docentes por sección y horarios |
| `students` | Estudiantes, matrículas, representantes, parentescos y tipos de necesidades especiales |
| `grading` | Bloques de evaluación, componentes, actividades, calificaciones, resúmenes por periodo, historial y escalas cualitativas |
| `attendance` | Asistencia diaria, estados de asistencia y tipos de inasistencia |
| `behavior` | Incidentes conductuales, severidades, tipos de incidente y evaluaciones de comportamiento |
| `analytics` | Alertas tempranas, puntajes de riesgo académico, motor de configuración de scoring y simulador de modelo |
| `iam` | Administración de usuarios, roles y permisos |
| `catalogs` | Administración de catálogos del sistema |
| `notifications` | Notificaciones en tiempo real mediante Socket.IO |
| `teacher` / `student` / `representative` | Vistas específicas orientadas a cada perfil de usuario |
| `auth` / `profile` | Inicio de sesión, cambio forzado y recuperación de contraseña, y perfil de usuario |

---

## Autenticación, API y tiempo real

- **Endpoints IAM:** el cliente consume `/api/iam/login/`, `/api/iam/refresh/`, `/api/iam/logout/`, `/api/iam/password-reset/request/` y `/api/iam/password-reset/confirm/`.
- **Gestión de tokens:** el `access_token` se mantiene únicamente en memoria (`tokenManager`) y el `refresh_token` en `localStorage`. `apiClient` adjunta el header `Authorization: Bearer ...` automáticamente y encola/reintenta peticiones ante respuestas `401` renovando el token de acceso.
- **Borrado lógico en dos fases:** los modales de eliminación consultan primero el impacto en cascada y requieren confirmación explícita (`useSoftDeleteFlow`).
- **Proxy de desarrollo:** Vite redirige automáticamente `/api` y `/socket.io` (con soporte WebSocket) hacia `VITE_DEV_PROXY_TARGET` (por defecto `http://127.0.0.1:8000`).

---

## Requisitos e instalación

### Requisitos previos

- **Node.js 22+** y **pnpm** (recomendado para desarrollo local).
- **Docker** y **Docker Compose** (opcional, para ejecución en contenedor).
- Una instancia activa de `EduManage_BACK` en `http://127.0.0.1:8000` (o la URL configurada en `.env`).

### Opción 1: Ejecución local (recomendado)

```bash
# 1. Clonar el repositorio (si trabajas de forma independiente)
git clone https://github.com/Jaguilars5/EduManage_WEB.git
cd EduManage_WEB

# 2. Configurar variables de entorno
cp .env.example .env

# 3. Instalar dependencias
pnpm install

# 4. Iniciar servidor de desarrollo
pnpm run dev
```

La aplicación quedará disponible en `http://localhost:5173`.

### Opción 2: Ejecución con Docker Compose

```bash
docker compose up --build
```

La aplicación quedará expuesta en `http://localhost:5173` conectada al backend del host mediante `http://host.docker.internal:8000`.

---

## Variables de entorno

Copia [.env.example](.env.example) a `.env`:

```env
VITE_API_URL=http://127.0.0.1:8000
VITE_SOCKET_URL=http://127.0.0.1:8000
VITE_DEV_PROXY_TARGET=http://127.0.0.1:8000
```

| Variable | Descripción |
| :--- | :--- |
| `VITE_API_URL` | URL base del backend para peticiones HTTP (si se omite en desarrollo, las rutas relativas pasan por el proxy de Vite). |
| `VITE_SOCKET_URL` | URL del servidor Socket.IO para notificaciones en tiempo real. |
| `VITE_DEV_PROXY_TARGET` | Destino del proxy de Vite para `/api` y `/socket.io` en desarrollo. |

---

## Scripts disponibles

```bash
pnpm run dev        # Servidor de desarrollo Vite (--host) en :5173
pnpm run build      # Verificación de tipos (tsc -b) + build de producción
pnpm run typecheck  # Verificación estricta de TypeScript sin emitir archivos
pnpm run lint       # Análisis estático con ESLint
pnpm run format     # Formateo del código fuente con Prettier
pnpm run preview    # Vista previa local del build de producción
```

---

## Arquitectura y estructura del proyecto

### Alias de rutas (`tsconfig.app.json` y `vite.config.ts`)

| Alias | Destino |
| :--- | :--- |
| `@app/*` | `src/app/*` |
| `@features/*` | `src/features/*` |
| `@shared/*` | `src/shared/*` |
| `@scheduling/*` | `src/features/scheduling/*` |

### Organización de directorios

```text
src/
├── app/
│   ├── routes/             # Configuración de rutas públicas y privadas
│   ├── routes.config.ts    # Registro centralizado de rutas, roles y permisos
│   └── styles/             # Estilos globales y tokens de clases compartidas
├── features/               # Módulos de dominio (estructura plana por entidad)
│   ├── academic/
│   ├── analytics/
│   ├── attendance/
│   ├── auth/
│   ├── behavior/
│   ├── catalogs/
│   ├── dashboard/
│   ├── grading/
│   ├── iam/
│   ├── institutions/
│   ├── notifications/
│   ├── profile/
│   ├── representative/
│   ├── student/
│   ├── students/
│   └── teacher/
└── shared/
    ├── components/         # Formularios, Layout, Tablas, Paginación, Toasts
    ├── contexts/           # SocketContext (tiempo real)
    ├── hooks/              # Hooks de catálogos, Formik, soft-delete y permisos
    ├── redux/              # Store global y hooks tipados
    ├── services/           # Cliente Axios con refresh automático de JWT
    ├── types/              # Contratos de API, paginación y Socket.IO
    └── utils/              # Permisos, roles y manejo de errores de validación
```
