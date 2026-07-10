# Design System — Plan de Refactorización Visual

> **Objetivo**: Rediseñar el frontend de EduManage para incorporar una paleta con más color, manteniendo una apariencia profesional, sobria y consistente, especialmente en botones, estados, formularios y componentes interactivos.

---

## Reglas de Implementación Obligatorias

### Comentarios

- **PROHIBIDO** agregar comentarios en el código, excepto comentarios **JSDoc** (`/** ... */`) para documentar funciones, tipos, interfaces y componentes exportados.
- No se permiten comentarios de línea (`// ...`) ni comentarios de bloque (`/* ... */`) que no sean JSDoc.
- Los comentarios JSDoc deben usarse exclusivamente para:
  - Documentar funciones exportadas y sus parámetros
  - Documentar tipos e interfaces exportados
  - Documentar componentes React exportados
  - Describir el propósito de un módulo en el header del archivo

### Emojis

- **PROHIBIDO** el uso de emojis en cualquier parte del código, archivos de configuración, nombres de variables, strings de UI, mensajes de error, nombres de archivos, y documentación del proyecto.
- Esta regla aplica a:
  - Código fuente (`.ts`, `.tsx`, `.css`)
  - Archivos de configuración (`package.json`, `tsconfig.json`, etc.)
  - Strings de la interfaz de usuario (botones, labels, mensajes, toasts)
  - Nombres de archivos y directorios
  - Documentación (`.md`)
  - Commits de git

---

## 1. Diagnóstico Visual del Estado Actual

### 1.1 Stack Tecnológico
- React 19, TypeScript 6, Vite 8, Tailwind CSS 4 (`@tailwindcss/vite`)
- Redux Toolkit, React Router 7, Axios, Formik + Yup
- lucide-react (iconos)

### 1.2 Estructura de Estilos Actual
- **`globals.css`**: Bloque `@theme` con tokens mínimos (`primary`, `sidebar-*`, fonts, shadows, animations)
- **`styles.ts`**: Objetos de className para tablas, inputs, selects, checkboxes (patrón de delegación)
- **Componentes**: Mezcla de delegación vía `className` prop y estilos inline hardcodeados

### 1.3 Problemas Detectados

| # | Problema | Gravedad | Archivos Afectados |
|---|---|---|---|
| 1 | **Tokens de color faltantes** en `@theme`: no hay `--color-danger`, `--color-success`, `--color-warning`, `--color-info`, `--color-surface`, `--color-muted`, `--color-border-soft` | Alto | `globals.css` (definición), `Layout.tsx`, `ProfilePage.tsx`, `LoginForm.tsx` (uso) |
| 2 | **Tokens undefined referenciados**: `bg-muted/30`, `border-border-soft`, `bg-surface`, `text-danger` se usan pero no existen en `@theme` → fallan silenciosamente | Alto | `Layout.tsx`, `ProfilePage.tsx`, `LoginForm.tsx` |
| 3 | **Colores hardcodeados** en lugar del token `primary` | Alto | `SearchInput.tsx`, `Pagination.tsx`, `Spinner.tsx`, `CustomMultiSelect.tsx`, `StudentTable.tsx` |
| 4 | **Paletas mezcladas `gray` vs `slate`** | Medio | `SearchInput.tsx`, `Pagination.tsx`, `CustomMultiSelect.tsx`, `StudentTable.tsx` |
| 5 | **Estados faltantes** en componentes | Medio | `CustomMultiSelect.tsx` (sin `loadingOptions`), `Table.tsx` (sin estado `error`), `StudentTable.tsx` (sin `transition-colors`) |
| 6 | **Bug CSS**: `"aolute"` en vez de `"absolute"` | Alto | `CustomMultiSelect.tsx` línea 252 |
| 7 | **Typo en prop**: `contend` en vez de `content` | Medio | `TableSkeleton.tsx` |
| 8 | **Typo en filename**: `ErrrosInForm.tsx` | Bajo | `shared/components/ErrrosInForm.tsx` |
| 9 | **Inconsistencias entre páginas**: `StudentTable` usa `<select>` nativo, `UsersTable` usa `CustomSelect` | Medio | `StudentTable.tsx` vs `UsersTable.tsx` |
| 10 | **Hardcoded hex**: `bg-[#f3f3f5]` en Header | Medio | `Header.tsx` |
| 11 | **Faltan permisos**: `StudentPage` no tiene `canCreate`/`canEdit`/`canDelete` | Medio | `StudentPage.tsx` |
| 12 | **Inconsistencia de marca**: "EduManager" vs "EduManage" | Bajo | `LoginPage.tsx` vs `Navbar.tsx`/`Header.tsx` |
| 13 | **Sintaxis obsoleta**: `dark:text-gray-900` (Tailwind v3) | Bajo | `CustomMultiSelect.tsx` |
| 14 | **Duplicación de código**: Create/Edit forms lado a lado | Bajo | `UsersFormModal.tsx` |
| 15 | **Botón sin `shadow-sm`** | Bajo | `StudentPage.tsx` |
| 16 | **Tokens de dashboard faltantes**: no hay `--color-risk-*`, `--color-urgency-*`, `--color-attendance-*`, `--color-grade-*`, `--color-chart-*` en `@theme` | Alto | `globals.css` (definición), `dashboard.constants.ts`, `StudentDashboard.tsx`, `TeacherDashboard.tsx`, `RepresentativeDashboard.tsx`, `DirectorDashboard.tsx`, `CityParishRiskView.tsx`, `EnrollmentComparisonChart.tsx`, `CumulativeEnrollmentChart.tsx`, `PctBar.tsx`, `student.utils.ts` (uso) |
| 17 | **Colores hardcoded en dashboards**: `bg-red-600`, `bg-amber-400`, `bg-emerald-500`, `bg-blue-600`, `bg-purple-500`, `bg-rose-500`, `bg-cyan-500`, `bg-orange-600` usados directamente en vez de tokens | Alto | `dashboard.constants.ts`, todos los dashboards, `student.utils.ts` |
| 18 | **Tokens de asistencia faltantes**: `purple` no existe como token, `green-*` y `amber-*` usados sin alias semántico | Alto | `StudentDashboard.tsx`, `RepresentativeDashboard.tsx`, `student.utils.ts` |

### 1.4 Componentes Compartidos Existentes

| Componente | Ruta | Patrón de Estilo |
|---|---|---|
| `Badge` | `shared/components/Badge.tsx` | Variantes inline (primary, slate, red, outline) |
| `DetailRow` | `shared/components/DetailRow.tsx` | Hardcoded slate |
| `ErrrosInForm` | `shared/components/ErrrosInForm.tsx` | Hardcoded red |
| `PageHeader` | `shared/components/PageHeader.tsx` | Hardcoded slate |
| `Toast` | `shared/components/Toast.tsx` | Variantes inline (green, red, blue, yellow) |
| `CustomInput` | `Form/CustomInput/` | Delegación vía `className` prop |
| `CustomSelect` | `Form/CustomSelect/` | Delegación vía `className` prop + fallbacks hardcodeados |
| `CustomCheckbox` | `Form/CustomCheckbox/` | Delegación vía `className` prop |
| `CustomTextArea` | `Form/CustomTextArea/` | Delegación vía `className` prop |
| `CustomMultiSelect` | `Form/CustomMultiSelect/` | Hardcoded indigo + fallbacks hardcodeados |
| `SearchInput` | `Form/SearchInput/` | Hardcoded blue + gray |
| `CustomTable` | `Table/Table.tsx` | Delegación vía `className` prop |
| `TableSkeleton` | `Table/TableSkeleton.tsx` | Delegación vía `className` prop |
| `TableRowOptions` | `Table/TableRowOptions.tsx` | Hardcoded indigo, green, red |
| `Pagination` | `Pagination/Pagination.tsx` | Hardcoded blue + gray |
| `Spinner` | `Form/CustomSelect/Spinner.tsx` | Hardcoded blue |
| `Layout` | `Layout/Layout.tsx` | `bg-muted/30` (undefined) |
| `Header` | `Layout/Header.tsx` | `bg-[#f3f3f5]` (hardcoded hex) |
| `Navbar` | `Layout/Navbar.tsx` | Hardcoded slate + primary |

---

## 2. Propuesta de Paleta Profesional

### 2.1 Justificación
- Se mantiene el `primary` azul noche (`#030213`) como ancla de marca institucional
- Los colores semánticos usan tonos más oscuros y menos saturados que los default de Tailwind para evitar apariencia "informal"
- Todos los fondos semánticos son muy claros (bg en 50) para mantener legibilidad
- Paleta unificada bajo `slate-*` como base neutra

### 2.2 Colores Primarios

| Token | Valor | Uso |
|---|---|---|
| `--color-primary` | `#030213` | Acciones principales, links activos, nav activa |
| `--color-primary-hover` | `#1a1830` | Hover en botones primarios |
| `--color-primary-soft` | `#eef2ff` | Fondos sutiles, badges, highlights |
| `--color-primary-fg` | `#ffffff` | Texto sobre fondos primarios |

### 2.3 Colores Semánticos Base

| Token | Valor | Uso |
|---|---|---|
| `--color-success` | `#0f973d` | Mensajes de éxito, confirmaciones, estados activos |
| `--color-success-bg` | `#f0fdf4` | Fondo de alertas/badges de éxito |
| `--color-warning` | `#b45309` | Advertencias, estados pendientes, atención |
| `--color-warning-bg` | `#fffbeb` | Fondo de alertas/badges de advertencia |
| `--color-danger` | `#b91c1c` | Errores, eliminaciones, estados críticos |
| `--color-danger-bg` | `#fef2f2` | Fondo de alertas/badges de error |
| `--color-info` | `#1e40af` | Información, notificaciones, ayuda |
| `--color-info-bg` | `#eff6ff` | Fondo de alertas/badges de info |

### 2.3.1 Colores de Riesgo

| Token | Valor | Uso |
|---|---|---|
| `--color-risk-high` | `#dc2626` | Riesgo alto, barras de riesgo, badges |
| `--color-risk-high-bg` | `#fef2f2` | Fondo de cards/boxes de riesgo alto |
| `--color-risk-high-soft` | `#fee2e2` | Badges de riesgo alto |
| `--color-risk-moderate` | `#f59e0b` | Riesgo moderado, barras de riesgo |
| `--color-risk-moderate-bg` | `#fffbeb` | Fondo de cards/boxes de riesgo moderado |
| `--color-risk-moderate-soft` | `#fef3c7` | Badges de riesgo moderado |
| `--color-risk-low` | `#10b981` | Riesgo bajo, barras de riesgo |
| `--color-risk-low-bg` | `#ecfdf5` | Fondo de cards/boxes de riesgo bajo |
| `--color-risk-low-soft` | `#d1fae5` | Badges de riesgo bajo |

### 2.3.2 Colores de Urgencia

| Token | Valor | Uso |
|---|---|---|
| `--color-urgency-critical` | `#dc2626` | Alertas críticas, urgencia máxima |
| `--color-urgency-high` | `#ea580c` | Alertas de alta urgencia, "por calificar" |
| `--color-urgency-medium` | `#f59e0b` | Alertas de urgencia media |
| `--color-urgency-low` | `#e2e8f0` | Alertas de baja urgencia |

### 2.3.3 Colores de Asistencia

| Token | Valor | Uso |
|---|---|---|
| `--color-attendance-present` | `#16a34a` | Estado presente, conteo presente |
| `--color-attendance-present-bg` | `#f0fdf4` | Fondo de boxes de presente |
| `--color-attendance-absent` | `#dc2626` | Estado ausente, conteo ausente |
| `--color-attendance-absent-bg` | `#fef2f2` | Fondo de boxes de ausente |
| `--color-attendance-late` | `#d97706` | Estado tardanza, conteo tardanza |
| `--color-attendance-late-bg` | `#fffbeb` | Fondo de boxes de tardanza |
| `--color-attendance-justified` | `#9333ea` | Estado justificado, conteo justificado |
| `--color-attendance-justified-bg` | `#faf5ff` | Fondo de boxes de justificado |

### 2.3.4 Colores de Estado Académico

| Token | Valor | Uso |
|---|---|---|
| `--color-grade-high` | `#059669` | Promedio >= 7, calificación alta |
| `--color-grade-high-bg` | `#d1fae5` | Badge de promedio alto |
| `--color-grade-medium` | `#d97706` | Promedio >= 5, calificación media |
| `--color-grade-medium-bg` | `#fef3c7` | Badge de promedio medio |
| `--color-grade-low` | `#dc2626` | Promedio < 5, calificación baja |
| `--color-grade-low-bg` | `#fee2e2` | Badge de promedio bajo |

### 2.3.5 Paleta de Gráficos

| Token | Valor | Uso |
|---|---|---|
| `--color-chart-1` | `#2563eb` | Serie 1 en gráficos de barras/comparación |
| `--color-chart-2` | `#10b981` | Serie 2 en gráficos |
| `--color-chart-3` | `#f59e0b` | Serie 3 en gráficos |
| `--color-chart-4` | `#a855f7` | Serie 4 en gráficos |
| `--color-chart-5` | `#f43f5e` | Serie 5 en gráficos |
| `--color-chart-6` | `#06b6d4` | Serie 6 en gráficos |

### 2.4 Neutros Extendidos

| Token | Valor | Uso |
|---|---|---|
| `--color-surface` | `#ffffff` | Fondo de tarjetas, modales, inputs |
| `--color-surface-secondary` | `#f8fafc` | Fondo de página, secciones alternas |
| `--color-border` | `#e2e8f0` | Bordes estándar, separadores |
| `--color-border-soft` | `#f1f5f9` | Bordes sutiles, cards |
| `--color-muted` | `#f1f5f9` | Fondos deshabilitados, áreas inactivas |
| `--color-text` | `#0f172a` | Texto principal |
| `--color-text-secondary` | `#64748b` | Texto secundario, descripciones |
| `--color-text-muted` | `#94a3b8` | Placeholder, texto deshabilitado |

### 2.5 Reglas de Uso de Color

| Situación | Color a usar |
|---|---|
| Acción principal (guardar, crear, confirmar) | `primary` |
| Acción destructiva (eliminar, desactivar) | `danger` |
| Acción secundaria (cancelar, retroceder) | `outline` con `border-border` |
| Estado exitoso | `success` |
| Estado de advertencia | `warning` |
| Estado informativo | `info` |
| Riesgo alto | `risk-high` |
| Riesgo moderado | `risk-moderate` |
| Riesgo bajo | `risk-low` |
| Alerta crítica | `urgency-critical` |
| Alerta alta / pendiente | `urgency-high` |
| Alerta media | `urgency-medium` |
| Alerta baja | `urgency-low` |
| Asistencia presente | `attendance-present` |
| Asistencia ausente | `attendance-absent` |
| Asistencia tardanza | `attendance-late` |
| Asistencia justificada | `attendance-justified` |
| Calificación alta (>= 7) | `grade-high` |
| Calificación media (>= 5) | `grade-medium` |
| Calificación baja (< 5) | `grade-low` |
| Serie de gráfico (1-6) | `chart-1` a `chart-6` |
| Texto principal | `text` |
| Texto secundario / descripción | `text-secondary` |
| Placeholder / disabled | `text-muted` |
| Fondo de página | `surface-secondary` |
| Fondo de tarjeta/modal | `surface` |
| Borde de input | `border` |
| Borde sutil / separador | `border-soft` |

---

## 3. Definición de Tokens de Diseño

### 3.1 Tipografía

| Jerarquía | Familia | Tamaño | Peso | Line-height | Uso |
|---|---|---|---|---|---|
| Display | Inter | 2rem (32px) | 800 (Extrabold) | 1.2 | Títulos de página |
| H1 | Inter | 1.5rem (24px) | 800 (Extrabold) | 1.3 | Subtítulos principales |
| H2 | Inter | 1.25rem (20px) | 700 (Bold) | 1.3 | Headers de sección |
| H3 | Inter | 1.125rem (18px) | 600 (Semibold) | 1.4 | Subheaders |
| Body | Inter | 1rem (16px) | 400 (Regular) | 1.5 | Texto base |
| Body Small | Inter | 0.875rem (14px) | 400 (Regular) | 1.5 | Texto secundario |
| Label | Inter | 0.875rem (14px) | 500 (Medium) | 1.4 | Labels de formularios |
| Caption | Inter | 0.75rem (12px) | 600 (Semibold) | 1.3 | Captions, badges, timestamps |
| Overline | Inter | 0.75rem (12px) | 700 (Bold) | 1.3 | Section labels (uppercase) |
| Mono | JetBrains Mono | 0.875rem (14px) | 400 (Regular) | 1.5 | Código, IDs |

### 3.2 Escala de Spacing

| Token | Valor | Uso común |
|---|---|---|
| `space-0.5` | 2px | Gaps mínimos entre iconos |
| `space-1` | 4px | Padding interno de badges, chips |
| `space-2` | 8px | Padding de inputs, gaps pequeños |
| `space-3` | 12px | Padding de botones, gaps estándar |
| `space-4` | 16px | Padding de cards, gaps de formulario |
| `space-5` | 20px | Padding de secciones |
| `space-6` | 24px | Padding de páginas, gaps grandes |
| `space-8` | 32px | Margen entre secciones |
| `space-10` | 40px | Margen entre bloques |
| `space-12` | 48px | Margen entre páginas |

### 3.3 Radios de Borde

| Token | Valor | Uso |
|---|---|---|
| `radius-none` | 0 | Sin radio |
| `radius-sm` | 4px | Badges, tags pequeños |
| `radius-md` | 6px | Inputs, selects, botones |
| `radius-lg` | 8px | Cards, modales, dropdowns |
| `radius-xl` | 12px | Cards destacadas, contenedores |
| `radius-2xl` | 16px | Modales grandes, login card |
| `radius-full` | 9999px | Avatares, pills, toggles |

### 3.4 Sombras

| Token | Valor | Uso |
|---|---|---|
| `shadow-sm` | `0 1px 2px 0 rgba(0,0,0,0.05)` | Cards en reposo |
| `shadow-md` | `0 4px 6px -1px rgba(0,0,0,0.07), 0 2px 4px -2px rgba(0,0,0,0.05)` | Cards con hover |
| `shadow-lg` | `0 10px 15px -3px rgba(0,0,0,0.08), 0 4px 6px -4px rgba(0,0,0,0.04)` | Dropdowns |
| `shadow-xl` | `0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.06)` | Modales |
| `shadow-modal` | `0 20px 60px -12px rgba(0,0,0,0.25)` | Modales prominentes |
| `shadow-dropdown` | `0 10px 15px -3px rgba(0,0,0,0.08), 0 4px 6px -4px rgba(0,0,0,0.04)` | Menús desplegables |

### 3.5 Estados Visuales por Componente

| Estado | Descripción | Aplicación |
|---|---|---|
| **Default** | Estado base, sin interacción | Todos los componentes |
| **Hover** | Cursor sobre el elemento, cambio sutil de fondo/borde | Botones, links, rows de tabla, nav items |
| **Focus-visible** | Anillo de focus accesible (`ring-2 ring-primary ring-offset-2`) | Inputs, selects, botones, links |
| **Active** | Elemento presionado, fondo más oscuro | Botones, nav items activos |
| **Disabled** | Opacidad reducida (`opacity-60`), cursor `not-allowed` | Todos los interactivos |
| **Loading** | Spinner interno + texto "Cargando..." / "Guardando..." | Botones, tablas, selects |
| **Error** | Borde rojo, texto de error debajo | Inputs, selects, textareas |
| **Success** | Borde verde, checkmark opcional | Inputs con validación exitosa |
| **Selected** | Fondo `primary-soft`, borde `primary` | Checkbox, radio, opciones seleccionadas |
| **Empty** | Icono + texto centrado "No hay resultados" | Tablas, selects, listas |

---

## 4. Componentes Base — Variantes Visuales

### 4.1 Botones

| Variante | Fondo | Texto | Borde | Hover |
|---|---|---|---|---|
| `primary` | `bg-primary` | `text-white` | — | `bg-primary-hover` |
| `secondary` | `bg-slate-100` | `text-slate-700` | — | `bg-slate-200` |
| `outline` | `bg-white` | `text-slate-700` | `border border-border` | `bg-slate-50` |
| `ghost` | `transparent` | `text-slate-600` | — | `bg-slate-100` |
| `danger` | `bg-danger` | `text-white` | — | `bg-red-700` |
| `success` | `bg-success` | `text-white` | — | `bg-green-700` |
| `disabled` | Cualquiera | — | — | `opacity-60 cursor-not-allowed` |

### 4.2 Inputs

| Variante | Borde | Fondo | Texto |
|---|---|---|---|
| `default` | `border-border` | `bg-surface` | `text-text` |
| `focus` | `border-primary ring-1 ring-primary` | `bg-surface` | `text-text` |
| `error` | `border-danger ring-1 ring-danger` | `bg-surface` | `text-text` |
| `success` | `border-success ring-1 ring-success` | `bg-surface` | `text-text` |
| `disabled` | `border-border` | `bg-muted` | `text-text-muted` |

### 4.3 Badges

| Variante | Fondo | Texto |
|---|---|---|
| `primary` | `bg-primary-soft` | `text-primary` |
| `success` | `bg-success-bg` | `text-success` |
| `warning` | `bg-warning-bg` | `text-warning` |
| `danger` | `bg-danger-bg` | `text-danger` |
| `info` | `bg-info-bg` | `text-info` |
| `neutral` | `bg-slate-100` | `text-slate-700` |
| `outline` | `transparent` | `text-slate-600` + `border border-border` |

### 4.4 Alerts

| Variante | Fondo | Borde | Icono |
|---|---|---|---|
| `success` | `bg-success-bg` | `border-success/30` | `CheckCircle` en `text-success` |
| `error` | `bg-danger-bg` | `border-danger/30` | `AlertTriangle` en `text-danger` |
| `warning` | `bg-warning-bg` | `border-warning/30` | `AlertCircle` en `text-warning` |
| `info` | `bg-info-bg` | `border-info/30` | `Info` en `text-info` |

---

## 5. Página de Design System

### 5.1 Estructura de Archivos

```
src/features/design-system/
  index.ts                              # barrel export
  DesignSystemPage.tsx                  # página principal con navegación lateral
  design-system.routes.ts              # configuración de ruta
  components/
    DesignSystemSidebar.tsx             # navegación entre secciones
    ColorTokens.tsx                     # grilla visual de colores
    TypographyTokens.tsx                # muestras tipográficas
    SpacingTokens.tsx                   # visualización de spacing scale
    ButtonShowcase.tsx                  # botones × variantes × estados
    InputShowcase.tsx                   # inputs × variantes × estados
    SelectShowcase.tsx                  # selects × variantes × estados
    TextareaShowcase.tsx                # textareas × estados
    CheckboxRadioSwitchShowcase.tsx     # checkboxes, radios, switches
    BadgeShowcase.tsx                   # badges × variantes
    AlertShowcase.tsx                   # alerts + toasts
    TableShowcase.tsx                   # tabla completa con skeleton, empty, error, loading
    ModalShowcase.tsx                   # modales con diferentes contenidos
    PaginationShowcase.tsx              # paginación en diferentes estados
    DropdownShowcase.tsx                # dropdowns con iconos, divisores
    CardPanelShowcase.tsx               # cards, paneles
    FormShowcase.tsx                    # formulario completo con validación
    DashboardShowcase.tsx               # RiskBar, PctBar, StatCard, badges de riesgo/urgencia/asistencia/calificación, paleta de gráficos
```

### 5.2 Ruta

- Ruta: `/design-system`
- Protegida (dentro del Layout con sidebar)
- Integrada en `routes.config.ts` siguiendo el patrón canónico del proyecto

### 5.3 Contenido de la Página

La página tendrá una navegación lateral con las siguientes secciones:

1. **Tokens** — Colores, Tipografía, Spacing, Sombras, Radii
2. **Botones** — Todas las variantes × todos los estados
3. **Inputs** — Text, password, email, file, search × todos los estados
4. **Selects** — Single, Multi × todos los estados (incluyendo loading, empty)
5. **Textarea** — Todos los estados
6. **Checkbox / Radio / Switch** — Checked, unchecked, indeterminate, disabled, error
7. **Badges** — Todas las variantes
8. **Alerts / Toasts** — Success, error, warning, info
9. **Tablas** — Default, loading skeleton, empty, error, con filtros, con paginación
10. **Modales** — Default, con formulario, confirmación de eliminación, loading
11. **Paginación** — First page, middle, last page, loading, disabled
12. **Dropdowns** — Default, con iconos, con divisores, con búsqueda
13. **Cards / Paneles** — Default, con header actions, elevated, bordered
14. **Formularios** — Formulario completo demostrando validación en tiempo real
15. **Dashboard** — RiskBar, PctBar, StatCard, badges de riesgo/urgencia/asistencia/calificación, paleta de gráficos

Cada showcase incluye:
- Labels que identifican cada variante/estado
- Código de ejemplo colapsable
- Todos los estados visuales documentados

---

## 6. Refactorización Progresiva por Fases

### Fase 1: Foundation — Tokens y Componentes Compartidos

**Objetivo**: Establecer la base del design system con todos los tokens definidos y corregir bugs críticos en componentes compartidos.

#### 1.1 Definición de Tokens (globals.css)

| # | Archivo | Cambio |
|---|---|---|
| 1 | `src/app/styles/globals.css` | Agregar tokens semánticos base: `danger`, `success`, `warning`, `info`, `surface`, `muted`, `border-soft`, `text`, `text-secondary`, `text-muted` |
| 2 | `src/app/styles/globals.css` | Agregar tokens de riesgo: `risk-high`, `risk-moderate`, `risk-low` + variantes `-bg` y `-soft` |
| 3 | `src/app/styles/globals.css` | Agregar tokens de urgencia: `urgency-critical`, `urgency-high`, `urgency-medium`, `urgency-low` |
| 4 | `src/app/styles/globals.css` | Agregar tokens de asistencia: `attendance-present`, `attendance-absent`, `attendance-late`, `attendance-justified` + `-bg` |
| 5 | `src/app/styles/globals.css` | Agregar tokens de estado académico: `grade-high`, `grade-medium`, `grade-low` + `-bg` |
| 6 | `src/app/styles/globals.css` | Agregar paleta de gráficos: `chart-1` a `chart-6` |

#### 1.2 Bugs Críticos en Componentes Compartidos

| # | Archivo | Cambio |
|---|---|---|
| 7 | `src/shared/components/Form/CustomMultiSelect/CustomMultiSelect.tsx` | Fix `"aolute"` → `"absolute"` (línea 252) |
| 8 | `src/shared/components/Table/TableSkeleton.tsx` | Renombrar prop `contend` → `content` |
| 9 | `src/shared/components/ErrrosInForm.tsx` | Renombrar archivo a `ErrorsInForm.tsx` |

#### 1.3 Normalización de Colores en Componentes Compartidos

| # | Archivo | Cambio |
|---|---|---|
| 10 | `src/shared/components/Form/SearchInput/SearchInput.tsx` | `blue-500` → `primary`, `gray-*` → `slate-*` |
| 11 | `src/shared/components/Pagination/Pagination.tsx` | `blue-500` → `primary`, `gray-*` → `slate-*` |
| 12 | `src/shared/components/Form/CustomSelect/Spinner.tsx` | Default color `blue-600` → `primary` |
| 13 | `src/shared/components/Form/CustomMultiSelect/CustomMultiSelect.tsx` | `indigo-*` → `primary-*`, `gray-*` → `slate-*`, remover `dark:` v3 |
| 14 | `src/shared/components/Table/TableRowOptions.tsx` | `indigo-*` → `primary-*` |
| 15 | `src/shared/components/Toast.tsx` | Usar tokens semánticos (`success`, `danger`, `warning`, `info`) en vez de colores directos |
| 16 | `src/shared/components/ErrorsInForm.tsx` | Usar tokens `danger` / `danger-bg` |
| 17 | `src/shared/components/Badge.tsx` | Usar tokens semánticos (`success`, `warning`, `danger`, `info`) |

#### 1.4 Mejoras de Componentes Compartidos

| # | Archivo | Cambio |
|---|---|---|
| 18 | `src/shared/components/Form/CustomMultiSelect/CustomMultiSelect.tsx` | Agregar prop `loadingOptions` |
| 19 | `src/shared/components/Table/Table.tsx` | Agregar estado `error` visual |
| 20 | `src/shared/components/Layout/Header.tsx` | `bg-[#f3f3f5]` → token `surface-secondary` |
| 21 | `src/shared/components/Layout/Layout.tsx` | `bg-muted/30` → `bg-muted` (ahora definido) |
| 22 | `src/app/styles/styles.ts` | Actualizar className objects para usar los nuevos tokens |
| 23 | `src/shared/components/Form/CustomSelect/CustomSelect.tsx` | Actualizar fallbacks hardcodeados a tokens |
| 24 | `src/shared/components/Form/CustomInput/CustomInput.tsx` | Agregar estado `success` visual |
| 25 | Todos los componentes compartidos | Agregar `focus-visible` ring consistente |
| 26 | Todos los botones compartidos | Agregar `transition-colors` donde falte |

**Criterios de aceptación**:
- [ ] Todos los tokens definidos en `globals.css`
- [ ] `npm run typecheck && npm run lint` pasa sin errores
- [ ] Componentes compartidos usan tokens en vez de colores hardcoded
- [ ] No hay regresiones visuales en páginas que usan componentes compartidos

---

### Fase 2: Auth Feature

**Objetivo**: Migrar el módulo de autenticación al design system.

#### 2.1 Login

| # | Archivo | Cambio |
|---|---|---|
| 27 | `src/features/auth/LoginPage.tsx` | "EduManager" → "EduManage" |
| 28 | `src/features/auth/components/LoginForm.tsx` | Verificar que `text-danger` funciona con el token definido |

**Criterios de aceptación**:
- [ ] Login usa tokens del design system
- [ ] Mensajes de error usan `danger` token
- [ ] `npm run typecheck && npm run lint` pasa sin errores

---

### Fase 3: Students Feature

**Objetivo**: Migrar el módulo de estudiantes al design system.

#### 3.1 Student Page y Table

| # | Archivo | Cambio |
|---|---|---|
| 29 | `src/features/students/student/components/StudentTable.tsx` | `gray-*` → `slate-*`, `blue-500` → `primary`, native `<select>` → `CustomSelect`, agregar `transition-colors` |
| 30 | `src/features/students/student/StudentPage.tsx` | Agregar permission gating, agregar `shadow-sm` al botón |

#### 3.2 Student Utils (compartido con Dashboard)

| # | Archivo | Cambio |
|---|---|---|
| 31 | `src/features/student/student.utils.ts` | Reemplazar `averageBadge`, `scoreBadge`, `statusBadge`, `severityBadge`, `severityDot` para usar tokens (`bg-grade-high`, `bg-grade-medium`, `bg-grade-low`, `bg-attendance-present`, `bg-attendance-absent`, `bg-attendance-late`, `bg-attendance-justified`, `bg-risk-high`, `bg-risk-moderate`, `bg-risk-low`) |

**Criterios de aceptación**:
- [ ] StudentPage y StudentTable usan tokens del design system
- [ ] Student utils usan tokens semánticos
- [ ] `npm run typecheck && npm run lint` pasa sin errores

---

### Fase 4: Dashboard Feature

**Objetivo**: Migrar todos los dashboards al design system, organizados por tipo de usuario.

#### 4.1 Dashboard Shared Components

| # | Archivo | Cambio |
|---|---|---|
| 32 | `src/features/dashboard/shared/dashboard.constants.ts` | Reemplazar valores hardcoded (`bg-red-600`, `bg-amber-400`, `bg-emerald-500`, `bg-blue-600`, `bg-purple-500`, `bg-rose-500`, `bg-cyan-500`, `bg-orange-600`) por tokens (`bg-risk-high`, `bg-risk-moderate`, `bg-risk-low`, `bg-chart-1`, `bg-chart-2`, `bg-chart-3`, `bg-chart-4`, `bg-chart-5`, `bg-chart-6`, `bg-urgency-critical`, `bg-urgency-high`, `bg-urgency-medium`, `bg-urgency-low`) |
| 33 | `src/features/dashboard/shared/components/PctBar.tsx` | Reemplazar `bg-blue-600` por `bg-chart-1` |

#### 4.2 Student Dashboard

| # | Archivo | Cambio |
|---|---|---|
| 34 | `src/features/dashboard/student-dashboard/StudentDashboard.tsx` | Reemplazar colores hardcoded por tokens (`text-attendance-present`, `text-attendance-absent`, `text-attendance-late`, `text-attendance-justified`, `bg-attendance-present-bg`, `bg-attendance-absent-bg`, `bg-attendance-late-bg`, `bg-attendance-justified-bg`, `text-grade-high`, `text-grade-medium`, `text-grade-low`) |

**Criterios de aceptación**:
- [ ] StudentDashboard usa tokens de asistencia y calificaciones
- [ ] Badges de promedio usan `grade-high`, `grade-medium`, `grade-low`
- [ ] `npm run typecheck && npm run lint` pasa sin errores

#### 4.3 Teacher Dashboard

| # | Archivo | Cambio |
|---|---|---|
| 35 | `src/features/dashboard/teacher-dashboard/TeacherDashboard.tsx` | Reemplazar colores hardcoded por tokens (`text-risk-high`, `text-risk-moderate`, `text-risk-low`, `bg-risk-high`, `bg-risk-moderate`, `bg-risk-low`, `text-urgency-high`) |

**Criterios de aceptación**:
- [ ] TeacherDashboard usa tokens de riesgo y urgencia
- [ ] Barras de riesgo usan `risk-high`, `risk-moderate`, `risk-low`
- [ ] `npm run typecheck && npm run lint` pasa sin errores

#### 4.4 Representative Dashboard

| # | Archivo | Cambio |
|---|---|---|
| 36 | `src/features/dashboard/representative-dashboard/RepresentativeDashboard.tsx` | Reemplazar colores hardcoded por tokens de asistencia y calificaciones |

**Criterios de aceptación**:
- [ ] RepresentativeDashboard usa tokens de asistencia y calificaciones
- [ ] `npm run typecheck && npm run lint` pasa sin errores

#### 4.5 Director Dashboard

| # | Archivo | Cambio |
|---|---|---|
| 37 | `src/features/dashboard/director-dashboard/DirectorDashboard.tsx` | Reemplazar colores hardcoded por tokens de riesgo y urgencia |
| 38 | `src/features/dashboard/director-dashboard/components/EnrollmentComparisonChart.tsx` | Reemplazar `CHART_BG_COLORS` hardcoded por `bg-chart-1` a `bg-chart-6` |
| 39 | `src/features/dashboard/director-dashboard/components/CumulativeEnrollmentChart.tsx` | Reemplazar gradiente `from-blue-600 to-blue-400` por `from-chart-1 to-chart-1/60` |
| 40 | `src/features/dashboard/director-dashboard/components/CityParishRiskView.tsx` | Reemplazar colores hardcoded por tokens de riesgo (`border-risk-high`, `bg-risk-high-bg`, `text-risk-high`, `border-risk-moderate`, `bg-risk-moderate-bg`, `text-risk-moderate`, `border-risk-low`, `bg-risk-low-bg`, `text-risk-low`) |

**Criterios de aceptación**:
- [ ] DirectorDashboard usa tokens de riesgo y urgencia
- [ ] Gráficos usan paleta `chart-1` a `chart-6`
- [ ] CityParishRiskView usa tokens de riesgo
- [ ] `npm run typecheck && npm run lint` pasa sin errores

---

### Fase 5: IAM Feature

**Objetivo**: Migrar el módulo de gestión de usuarios al design system.

#### 5.1 Users

| # | Archivo | Cambio |
|---|---|---|
| 41 | `src/features/iam/users/components/UsersFormModal.tsx` | Refactor duplicación create/edit |

**Criterios de aceptación**:
- [ ] UsersFormModal usa tokens del design system
- [ ] Código refactorizado sin duplicación
- [ ] `npm run typecheck && npm run lint` pasa sin errores

---

### Fase 6: Profile Feature

**Objetivo**: Migrar el perfil de usuario al design system.

#### 6.1 Profile Page

| # | Archivo | Cambio |
|---|---|---|
| 42 | `src/features/profile/ProfilePage.tsx` | Verificar que `border-border-soft` y `bg-surface` funcionan con los tokens definidos |

**Criterios de aceptación**:
- [ ] ProfilePage usa tokens del design system
- [ ] `npm run typecheck && npm run lint` pasa sin errores

---

### Fase 7: Institutions Feature

**Objetivo**: Migrar el módulo de instituciones (5 sub-módulos) al design system.

#### 7.1 School Year

| # | Archivo | Cambio |
|---|---|---|
| 43 | `src/features/institutions/school-year/SchoolYearsPage.tsx` | `text-slate-800` → `text-text`, `text-slate-500` → `text-text-secondary` |
| 44 | `src/features/institutions/school-year/components/SchoolYearViewModal.tsx` | Reemplazar colores hardcoded por tokens (`text-text`, `text-text-secondary`, `text-text-muted`, `bg-surface`, `border-border`, `bg-danger-bg`, `text-danger`, `bg-success-bg`, `text-success`, `bg-risk-low`, `bg-muted`, `text-danger` hover) |
| 45 | `src/features/institutions/school-year/components/SchoolYearTable.tsx` | Reemplazar `border-slate-200` → `border-border`, `bg-white` → `bg-surface`, `bg-slate-50/50` → `bg-surface-secondary`, `text-slate-400` → `text-text-muted`, `hover:bg-slate-100` → `hover:bg-muted`, `text-red-400` → `text-danger/50`, `hover:bg-red-50` → `hover:bg-danger-bg` |
| 46 | `src/features/institutions/school-year/components/SchoolYearFormModal.tsx` | Reemplazar colores hardcoded por tokens |
| 47 | `src/features/institutions/school-year/components/SchoolYearDeleteModal.tsx` | Reemplazar colores hardcoded por tokens (`bg-warning-bg`, `text-warning`, `bg-danger-bg`, `text-danger`, `bg-success-bg`, `text-success`, `bg-danger` hover) |

#### 7.2 Academic Grade

| # | Archivo | Cambio |
|---|---|---|
| 48 | `src/features/institutions/academic-grade/AcademicGradePage.tsx` | Migrar a tokens |
| 49 | `src/features/institutions/academic-grade/components/AcademicGradeViewModal.tsx` | Migrar a tokens |
| 50 | `src/features/institutions/academic-grade/components/AcademicGradeTable.tsx` | Migrar a tokens |
| 51 | `src/features/institutions/academic-grade/components/AcademicGradeFormModal.tsx` | Migrar a tokens |
| 52 | `src/features/institutions/academic-grade/components/AcademicGradeDeleteModal.tsx` | Migrar a tokens |

#### 7.3 Academic Level

| # | Archivo | Cambio |
|---|---|---|
| 53 | `src/features/institutions/academic-level/AcademicLevelPage.tsx` | Migrar a tokens |
| 54 | `src/features/institutions/academic-level/components/AcademicLevelViewModal.tsx` | Migrar a tokens |
| 55 | `src/features/institutions/academic-level/components/AcademicLevelTable.tsx` | Migrar a tokens |
| 56 | `src/features/institutions/academic-level/components/AcademicLevelFormModal.tsx` | Migrar a tokens |
| 57 | `src/features/institutions/academic-level/components/AcademicLevelDeleteModal.tsx` | Migrar a tokens |

#### 7.4 Academic SubLevel

| # | Archivo | Cambio |
|---|---|---|
| 58 | `src/features/institutions/academic-sublevel/AcademicSubLevelPage.tsx` | Migrar a tokens |
| 59 | `src/features/institutions/academic-sublevel/components/AcademicSubLevelViewModal.tsx` | Migrar a tokens |
| 60 | `src/features/institutions/academic-sublevel/components/AcademicSubLevelTable.tsx` | Migrar a tokens |
| 61 | `src/features/institutions/academic-sublevel/components/AcademicSubLevelFormModal.tsx` | Migrar a tokens |
| 62 | `src/features/institutions/academic-sublevel/components/AcademicSubLevelDeleteModal.tsx` | Migrar a tokens |

#### 7.5 Section

| # | Archivo | Cambio |
|---|---|---|
| 63 | `src/features/institutions/section/SectionPage.tsx` | Migrar a tokens |
| 64 | `src/features/institutions/section/components/SectionViewModal.tsx` | Migrar a tokens |
| 65 | `src/features/institutions/section/components/SectionTable.tsx` | Migrar a tokens |
| 66 | `src/features/institutions/section/components/SectionFormModal.tsx` | Migrar a tokens |
| 67 | `src/features/institutions/section/components/SectionDeleteModal.tsx` | Migrar a tokens |

**Criterios de aceptación**:
- [ ] Todos los 25 archivos de institutions usan tokens del design system
- [ ] Patrones consistentes en ViewModal, Table, FormModal, DeleteModal
- [ ] `npm run typecheck && npm run lint` pasa sin errores

---

### Fase 8: Academic Feature

**Objetivo**: Migrar el módulo académico (7 sub-módulos) al design system.

#### 8.1 Academic Period

| # | Archivo | Cambio |
|---|---|---|
| 68 | `src/features/academic/academic-period/AcademicPeriodPage.tsx` | Migrar a tokens |
| 69 | `src/features/academic/academic-period/components/AcademicPeriodCard.tsx` | Migrar a tokens |
| 70 | `src/features/academic/academic-period/components/AcademicPeriodViewModal.tsx` | Migrar a tokens |
| 71 | `src/features/academic/academic-period/components/AcademicPeriodFormModal.tsx` | Migrar a tokens |
| 72 | `src/features/academic/academic-period/components/AcademicPeriodDeleteModal.tsx` | Migrar a tokens |
| 73 | `src/features/academic/academic-period/components/AcademicPeriodTable.tsx` | Migrar a tokens |

#### 8.2 Class Schedule

| # | Archivo | Cambio |
|---|---|---|
| 74 | `src/features/academic/class-schedule/ClassSchedulePage.tsx` | Migrar a tokens |
| 75 | `src/features/academic/class-schedule/components/ClassScheduleViewModal.tsx` | Migrar a tokens |
| 76 | `src/features/academic/class-schedule/components/ClassScheduleTable.tsx` | Migrar a tokens |
| 77 | `src/features/academic/class-schedule/components/ClassScheduleFormModal.tsx` | Migrar a tokens |
| 78 | `src/features/academic/class-schedule/components/ClassScheduleDeleteModal.tsx` | Migrar a tokens |

#### 8.3 Period Types

| # | Archivo | Cambio |
|---|---|---|
| 79 | `src/features/academic/period-types/PeriodTypePage.tsx` | Migrar a tokens |
| 80 | `src/features/academic/period-types/components/PeriodTypeViewModal.tsx` | Migrar a tokens |
| 81 | `src/features/academic/period-types/components/PeriodTypeTable.tsx` | Migrar a tokens |
| 82 | `src/features/academic/period-types/components/PeriodTypeFormModal.tsx` | Migrar a tokens |
| 83 | `src/features/academic/period-types/components/PeriodTypeDeleteModal.tsx` | Migrar a tokens |

#### 8.4 Subject

| # | Archivo | Cambio |
|---|---|---|
| 84 | `src/features/academic/subject/SubjectPage.tsx` | Migrar a tokens |
| 85 | `src/features/academic/subject/components/SubjectViewModal.tsx` | Migrar a tokens |
| 86 | `src/features/academic/subject/components/SubjectTable.tsx` | Migrar a tokens |
| 87 | `src/features/academic/subject/components/SubjectFormModal.tsx` | Migrar a tokens |
| 88 | `src/features/academic/subject/components/SubjectDeleteModal.tsx` | Migrar a tokens |

#### 8.5 Subject Academic Config

| # | Archivo | Cambio |
|---|---|---|
| 89 | `src/features/academic/subject-academic-config/SubjectAcademicConfigPage.tsx` | Migrar a tokens |
| 90 | `src/features/academic/subject-academic-config/components/SubjectAcademicConfigViewModal.tsx` | Migrar a tokens |
| 91 | `src/features/academic/subject-academic-config/components/SubjectAcademicConfigTable.tsx` | Migrar a tokens |
| 92 | `src/features/academic/subject-academic-config/components/SubjectAcademicConfigFormModal.tsx` | Migrar a tokens |
| 93 | `src/features/academic/subject-academic-config/components/SubjectAcademicConfigDeleteModal.tsx` | Migrar a tokens |

#### 8.6 Subject Offering

| # | Archivo | Cambio |
|---|---|---|
| 94 | `src/features/academic/subject-offering/SubjectOfferingPage.tsx` | Migrar a tokens |
| 95 | `src/features/academic/subject-offering/components/SubjectOfferingViewModal.tsx` | Migrar a tokens |
| 96 | `src/features/academic/subject-offering/components/SubjectOfferingTable.tsx` | Migrar a tokens |
| 97 | `src/features/academic/subject-offering/components/SubjectOfferingFormModal.tsx` | Migrar a tokens |
| 98 | `src/features/academic/subject-offering/components/SubjectOfferingDeleteModal.tsx` | Migrar a tokens |

#### 8.7 Teacher Subject Section

| # | Archivo | Cambio |
|---|---|---|
| 99 | `src/features/academic/teacher-subject-section/TeacherSubjectSectionPage.tsx` | Migrar a tokens |
| 100 | `src/features/academic/teacher-subject-section/components/TeacherSubjectSectionViewModal.tsx` | Migrar a tokens |
| 101 | `src/features/academic/teacher-subject-section/components/TeacherSubjectSectionTable.tsx` | Migrar a tokens |
| 102 | `src/features/academic/teacher-subject-section/components/TeacherSubjectSectionFormModal.tsx` | Migrar a tokens |
| 103 | `src/features/academic/teacher-subject-section/components/TeacherSubjectSectionDeleteModal.tsx` | Migrar a tokens |

**Criterios de aceptación**:
- [ ] Todos los 38 archivos de academic usan tokens del design system
- [ ] Patrones consistentes en todos los sub-módulos
- [ ] `npm run typecheck && npm run lint` pasa sin errores

---

### Fase 9: Grading Feature

**Objetivo**: Migrar el módulo de calificaciones (9 sub-módulos) al design system.

#### 9.1 Activity Types

| # | Archivo | Cambio |
|---|---|---|
| 104 | `src/features/grading/activity-types/ActivityTypesPage.tsx` | Migrar a tokens |
| 105 | `src/features/grading/activity-types/components/ActivityTypesTable.tsx` | Migrar a tokens |
| 106 | `src/features/grading/activity-types/components/ActivityTypesFormModal.tsx` | Migrar a tokens |
| 107 | `src/features/grading/activity-types/components/ActivityTypeViewModal.tsx` | Migrar a tokens |
| 108 | `src/features/grading/activity-types/components/ActivityTypeDeleteModal.tsx` | Migrar a tokens |

#### 9.2 Block Components

| # | Archivo | Cambio |
|---|---|---|
| 109 | `src/features/grading/block-components/BlockComponentsPage.tsx` | Migrar a tokens |
| 110 | `src/features/grading/block-components/components/BlockComponentViewModal.tsx` | Migrar a tokens |
| 111 | `src/features/grading/block-components/components/BlockComponentsTable.tsx` | Migrar a tokens |
| 112 | `src/features/grading/block-components/components/BlockComponentsFormModal.tsx` | Migrar a tokens |
| 113 | `src/features/grading/block-components/components/BlockComponentDeleteModal.tsx` | Migrar a tokens |

#### 9.3 Evaluation Blocks

| # | Archivo | Cambio |
|---|---|---|
| 114 | `src/features/grading/evaluation-blocks/EvaluationBlocksPage.tsx` | Migrar a tokens |
| 115 | `src/features/grading/evaluation-blocks/components/EvaluationBlockViewModal.tsx` | Migrar a tokens |
| 116 | `src/features/grading/evaluation-blocks/components/EvaluationBlockTable.tsx` | Migrar a tokens |
| 117 | `src/features/grading/evaluation-blocks/components/EvaluationBlockFormModal.tsx` | Migrar a tokens |
| 118 | `src/features/grading/evaluation-blocks/components/EvaluationBlockDeleteModal.tsx` | Migrar a tokens |

#### 9.4 Evaluative Activities

| # | Archivo | Cambio |
|---|---|---|
| 119 | `src/features/grading/evaluative-activities/EvaluativeActivitiesPage.tsx` | Migrar a tokens |
| 120 | `src/features/grading/evaluative-activities/components/EvaluativeActivityViewModal.tsx` | Migrar a tokens |
| 121 | `src/features/grading/evaluative-activities/components/EvaluativeActivityTable.tsx` | Migrar a tokens |
| 122 | `src/features/grading/evaluative-activities/components/EvaluativeActivityFormModal.tsx` | Migrar a tokens |
| 123 | `src/features/grading/evaluative-activities/components/EvaluativeActivityDeleteModal.tsx` | Migrar a tokens |

#### 9.5 Grade History

| # | Archivo | Cambio |
|---|---|---|
| 124 | `src/features/grading/grade-history/GradeHistoryPage.tsx` | Migrar a tokens |
| 125 | `src/features/grading/grade-history/components/GradeHistoryTable.tsx` | Migrar a tokens |

#### 9.6 Gradebook

| # | Archivo | Cambio |
|---|---|---|
| 126 | `src/features/grading/gradebook/GradebookPage.tsx` | Migrar a tokens (incluye `text-emerald-600`, `bg-emerald-600`, `border-emerald-200`, `bg-emerald-50`, `text-emerald-700`, `bg-red-50`, `text-red-600`) |
| 127 | `src/features/grading/gradebook/components/GradebookRoster.tsx` | Migrar a tokens (incluye `border-red-400`, `border-red-500`, `ring-red-400`, `text-red-500`) |
| 128 | `src/features/grading/gradebook/components/GradebookGradingBanner.tsx` | Migrar a tokens (incluye `border-red-200`, `bg-red-50`, `text-red-800`, `border-amber-200`, `bg-amber-50`, `text-amber-900`, `bg-amber-600`) |
| 129 | `src/features/grading/gradebook/components/ExtendDueDateModal.tsx` | Migrar a tokens |

#### 9.7 Period Grade Summaries

| # | Archivo | Cambio |
|---|---|---|
| 130 | `src/features/grading/period-grade-summaries/PeriodGradeSummariesPage.tsx` | Migrar a tokens |
| 131 | `src/features/grading/period-grade-summaries/components/PeriodGradeSummaryViewModal.tsx` | Migrar a tokens |
| 132 | `src/features/grading/period-grade-summaries/components/PeriodGradeSummariesTable.tsx` | Migrar a tokens |
| 133 | `src/features/grading/period-grade-summaries/components/PeriodGradeSummariesFormModal.tsx` | Migrar a tokens |
| 134 | `src/features/grading/period-grade-summaries/components/PeriodGradeSummaryDeleteModal.tsx` | Migrar a tokens |

#### 9.8 Qualitative Scales

| # | Archivo | Cambio |
|---|---|---|
| 135 | `src/features/grading/qualitative-scales/QualitativeScalesPage.tsx` | Migrar a tokens |
| 136 | `src/features/grading/qualitative-scales/components/QualitativeScaleViewModal.tsx` | Migrar a tokens |
| 137 | `src/features/grading/qualitative-scales/components/QualitativeScalesTable.tsx` | Migrar a tokens |
| 138 | `src/features/grading/qualitative-scales/components/QualitativeScalesFormModal.tsx` | Migrar a tokens |
| 139 | `src/features/grading/qualitative-scales/components/QualitativeScaleDeleteModal.tsx` | Migrar a tokens |

#### 9.9 Student Notes

| # | Archivo | Cambio |
|---|---|---|
| 140 | `src/features/grading/student-notes/StudentNotesPage.tsx` | Migrar a tokens |
| 141 | `src/features/grading/student-notes/components/StudentNoteViewModal.tsx` | Migrar a tokens |
| 142 | `src/features/grading/student-notes/components/StudentNotesTable.tsx` | Migrar a tokens |
| 143 | `src/features/grading/student-notes/components/StudentNotesFormModal.tsx` | Migrar a tokens |
| 144 | `src/features/grading/student-notes/components/StudentNoteDeleteModal.tsx` | Migrar a tokens |

**Criterios de aceptación**:
- [ ] Todos los 41 archivos de grading usan tokens del design system
- [ ] Gradebook usa tokens de estado académico (`grade-*`)
- [ ] Patrones consistentes en todos los sub-módulos
- [ ] `npm run typecheck && npm run lint` pasa sin errores

---

### Fase 10: Attendance Feature

**Objetivo**: Migrar el módulo de asistencia (4 sub-módulos) al design system.

#### 10.1 Absence Type

| # | Archivo | Cambio |
|---|---|---|
| 145 | `src/features/attendance/absence-type/AbsenceTypePage.tsx` | Migrar a tokens |
| 146 | `src/features/attendance/absence-type/components/AbsenceTypeViewModal.tsx` | Migrar a tokens |
| 147 | `src/features/attendance/absence-type/components/AbsenceTypeTable.tsx` | Migrar a tokens |
| 148 | `src/features/attendance/absence-type/components/AbsenceTypeFormModal.tsx` | Migrar a tokens |
| 149 | `src/features/attendance/absence-type/components/AbsenceTypeDeleteModal.tsx` | `hover:bg-red-700` → `hover:bg-danger` |

#### 10.2 Attendance

| # | Archivo | Cambio |
|---|---|---|
| 150 | `src/features/attendance/attendance/AttendancePage.tsx` | Migrar a tokens |
| 151 | `src/features/attendance/attendance/AttendanceSummaryPage.tsx` | `hover:bg-red-700` → `hover:bg-danger` |
| 152 | `src/features/attendance/attendance/components/AttendanceViewModal.tsx` | Migrar a tokens |
| 153 | `src/features/attendance/attendance/components/AttendanceTable.tsx` | Migrar a tokens |
| 154 | `src/features/attendance/attendance/components/AttendanceFormModal.tsx` | Migrar a tokens |

#### 10.3 Attendance Status

| # | Archivo | Cambio |
|---|---|---|
| 155 | `src/features/attendance/attendance-status/AttendanceStatusPage.tsx` | Migrar a tokens |
| 156 | `src/features/attendance/attendance-status/components/AttendanceStatusViewModal.tsx` | Migrar a tokens |
| 157 | `src/features/attendance/attendance-status/components/AttendanceStatusTable.tsx` | Migrar a tokens |
| 158 | `src/features/attendance/attendance-status/components/AttendanceStatusFormModal.tsx` | Migrar a tokens |
| 159 | `src/features/attendance/attendance-status/components/AttendanceStatusDeleteModal.tsx` | `hover:bg-red-700` → `hover:bg-danger` |

#### 10.4 Take Attendance

| # | Archivo | Cambio |
|---|---|---|
| 160 | `src/features/attendance/take-attendance/TakeAttendancePage.tsx` | `hover:bg-emerald-700` → `hover:bg-success` |
| 161 | `src/features/attendance/take-attendance/components/AttendanceScheduleBanner.tsx` | Migrar a tokens |
| 162 | `src/features/attendance/take-attendance/components/AttendanceRoster.tsx` | Migrar a tokens |

**Criterios de aceptación**:
- [ ] Todos los 19 archivos de attendance usan tokens del design system
- [ ] `npm run typecheck && npm run lint` pasa sin errores

---

### Fase 11: Behavior Feature

**Objetivo**: Migrar el módulo de comportamiento (4 sub-módulos) al design system.

#### 11.1 Behavior Evaluation

| # | Archivo | Cambio |
|---|---|---|
| 163 | `src/features/behavior/behavior-evaluation/BehaviorEvaluationPage.tsx` | Migrar a tokens |
| 164 | `src/features/behavior/behavior-evaluation/components/BehaviorEvaluationViewModal.tsx` | Migrar a tokens |
| 165 | `src/features/behavior/behavior-evaluation/components/BehaviorEvaluationTable.tsx` | Migrar a tokens |
| 166 | `src/features/behavior/behavior-evaluation/components/BehaviorEvaluationFormModal.tsx` | Migrar a tokens |

#### 11.2 Conduct Incident

| # | Archivo | Cambio |
|---|---|---|
| 167 | `src/features/behavior/conduct-incident/ConductIncidentPage.tsx` | Migrar a tokens |
| 168 | `src/features/behavior/conduct-incident/components/ConductIncidentViewModal.tsx` | Migrar a tokens |
| 169 | `src/features/behavior/conduct-incident/components/ConductIncidentTable.tsx` | Migrar a tokens |
| 170 | `src/features/behavior/conduct-incident/components/ConductIncidentFormModal.tsx` | Migrar a tokens |

#### 11.3 Incident Type

| # | Archivo | Cambio |
|---|---|---|
| 171 | `src/features/behavior/incident-type/IncidentTypePage.tsx` | Migrar a tokens |
| 172 | `src/features/behavior/incident-type/components/IncidentTypeViewModal.tsx` | Migrar a tokens |
| 173 | `src/features/behavior/incident-type/components/IncidentTypeTable.tsx` | Migrar a tokens |
| 174 | `src/features/behavior/incident-type/components/IncidentTypeFormModal.tsx` | Migrar a tokens |
| 175 | `src/features/behavior/incident-type/components/IncidentTypeDeleteModal.tsx` | `hover:bg-red-700` → `hover:bg-danger` |

#### 11.4 Severity

| # | Archivo | Cambio |
|---|---|---|
| 176 | `src/features/behavior/severity/SeverityPage.tsx` | Migrar a tokens |
| 177 | `src/features/behavior/severity/components/SeverityViewModal.tsx` | Migrar a tokens |
| 178 | `src/features/behavior/severity/components/SeverityTable.tsx` | Migrar a tokens |
| 179 | `src/features/behavior/severity/components/SeverityFormModal.tsx` | Migrar a tokens |
| 180 | `src/features/behavior/severity/components/SeverityDeleteModal.tsx` | `hover:bg-red-700` → `hover:bg-danger` |

**Criterios de aceptación**:
- [ ] Todos los 18 archivos de behavior usan tokens del design system
- [ ] `npm run typecheck && npm run lint` pasa sin errores

---

### Fase 12: Analytics Feature

**Objetivo**: Migrar el módulo de analítica (4 sub-módulos) al design system.

#### 12.1 Early Alerts

| # | Archivo | Cambio |
|---|---|---|
| 181 | `src/features/analytics/early-alerts/EarlyAlertPage.tsx` | Migrar a tokens |
| 182 | `src/features/analytics/early-alerts/components/EarlyAlertViewModal.tsx` | Migrar a tokens (incluye `bg-blue-50`, `bg-amber-50`, `bg-orange-50`, `bg-red-50`, `bg-emerald-50`, `bg-amber-500`, `bg-emerald-500`) |
| 183 | `src/features/analytics/early-alerts/components/EarlyAlertTable.tsx` | Migrar a tokens |
| 184 | `src/features/analytics/early-alerts/components/EarlyAlertMarkAttendedModal.tsx` | Migrar a tokens |
| 185 | `src/features/analytics/early-alerts/components/EarlyAlertDeleteModal.tsx` | Migrar a tokens |

#### 12.2 Model Evaluator

| # | Archivo | Cambio |
|---|---|---|
| 186 | `src/features/analytics/model-evaluator/ModelEvaluatorPage.tsx` | Migrar a tokens (incluye `bg-indigo-600`, `text-indigo-600`, `border-indigo-200`, `border-green-200`, `border-amber-200`, `border-orange-200`, `border-red-200`, `bg-indigo-100`, `text-indigo-800`) |

#### 12.3 Risk Scores

| # | Archivo | Cambio |
|---|---|---|
| 187 | `src/features/analytics/risk-scores/RiskScoreListPage.tsx` | Migrar a tokens |
| 188 | `src/features/analytics/risk-scores/RiskScoreDetailPage.tsx` | Migrar a tokens (incluye `bg-orange-400`) |
| 189 | `src/features/analytics/risk-scores/components/RiskScoreTable.tsx` | Migrar a tokens |

#### 12.4 Scoring Config

| # | Archivo | Cambio |
|---|---|---|
| 190 | `src/features/analytics/scoring-config/ScoringConfigPage.tsx` | Migrar a tokens (incluye `bg-indigo-100`, `text-indigo-800`, `border-indigo-200`, `bg-indigo-50`, `text-indigo-950`, `text-indigo-600`, `border-blue-200`, `bg-blue-50`, `text-blue-900`, `text-blue-600`, `border-red-200`, `bg-red-50`, `text-red-700`, `bg-emerald-100`, `text-emerald-700`, `bg-red-100`) |
| 191 | `src/features/analytics/scoring-config/ThresholdBands.tsx` | Migrar a tokens (incluye `border-red-200`, `bg-red-50`, `border-amber-200`, `bg-amber-50`, `border-green-200`, `bg-green-50`, `bg-red-500`, `bg-yellow-500`, `bg-green-500`) |

#### 12.5 Analytics Utils

| # | Archivo | Cambio |
|---|---|---|
| 192 | `src/features/analytics/analytics.utils.ts` | Reemplazar colores hardcoded (`text-red-700`, `bg-red-50`, `border-red-200`, `text-yellow-700`, `bg-yellow-50`, `border-yellow-200`, `text-green-700`, `bg-green-50`, `border-green-200`, `bg-red-500`, `bg-yellow-500`, `bg-green-500`) por tokens |

**Criterios de aceptación**:
- [ ] Todos los 11 archivos .tsx y 1 archivo .ts de analytics usan tokens del design system
- [ ] ModelEvaluator y ScoringConfig usan tokens de riesgo (`risk-*`)
- [ ] `npm run typecheck && npm run lint` pasa sin errores

---

### Fase 13: Teacher Feature

**Objetivo**: Migrar el módulo de profesor al design system.

| # | Archivo | Cambio |
|---|---|---|
| 193 | `src/features/teacher/TeacherSchedulePage.tsx` | Migrar a tokens (incluye `bg-red-50`, `text-red-600`, `text-slate-800`, `text-slate-500`, `text-slate-400`, `border-slate-200`, `bg-white`, `bg-slate-50`) |

**Criterios de aceptación**:
- [ ] TeacherSchedulePage usa tokens del design system
- [ ] `npm run typecheck && npm run lint` pasa sin errores

---

### Fase 14: Representative Feature

**Objetivo**: Migrar el módulo de representante al design system.

| # | Archivo | Cambio |
|---|---|---|
| 194 | `src/features/representative/RepresentativeSchedulePage.tsx` | Verificar que no tiene colores hardcoded (limpio) |
| 195 | `src/features/representative/RepresentativeGradesPage.tsx` | Verificar que no tiene colores hardcoded (limpio) |
| 196 | `src/features/representative/RepresentativeConductPage.tsx` | Verificar que no tiene colores hardcoded (limpio) |
| 197 | `src/features/representative/RepresentativeAttendancePage.tsx` | Verificar que no tiene colores hardcoded (limpio) |
| 198 | `src/features/representative/components/RepresentadoSelector.tsx` | Migrar a tokens (incluye `border-slate-200`, `bg-white`, `text-slate-800`, `text-slate-500`, `text-red-600`) |

**Criterios de aceptación**:
- [ ] Todos los 5 archivos de representative usan tokens del design system
- [ ] `npm run typecheck && npm run lint` pasa sin errores

---

### Fase 15: Notifications Feature

**Objetivo**: Migrar el módulo de notificaciones al design system.

| # | Archivo | Cambio |
|---|---|---|
| 199 | `src/features/notifications/components/NotificationDropdown.tsx` | Migrar a tokens (incluye `hover:bg-slate-50`, `bg-blue-50/70`, `text-slate-500`, `text-slate-900`, `text-slate-400`, `bg-white`, `border-slate-200`, `border-slate-100`) |

**Criterios de aceptación**:
- [ ] NotificationDropdown usa tokens del design system
- [ ] `npm run typecheck && npm run lint` pasa sin errores

---

### Fase 16: Design System Page

**Objetivo**: Crear la página de documentación del design system.

#### 16.1 Estructura del Módulo

| # | Archivo | Cambio |
|---|---|---|
| 200 | `src/features/design-system/index.ts` | Crear barrel export |
| 201 | `src/features/design-system/DesignSystemPage.tsx` | Crear página principal con navegación lateral |
| 202 | `src/features/design-system/design-system.routes.ts` | Crear configuración de ruta |
| 203 | `src/features/design-system/components/DesignSystemSidebar.tsx` | Crear navegación lateral |

#### 16.2 Token Showcases

| # | Archivo | Cambio |
|---|---|---|
| 204 | `src/features/design-system/components/ColorTokens.tsx` | Crear grilla visual de colores (incluyendo risk, urgency, attendance, grade, chart) |
| 205 | `src/features/design-system/components/TypographyTokens.tsx` | Crear muestras tipográficas |
| 206 | `src/features/design-system/components/SpacingTokens.tsx` | Crear visualización de spacing scale |

#### 16.3 Component Showcases

| # | Archivo | Cambio |
|---|---|---|
| 207 | `src/features/design-system/components/ButtonShowcase.tsx` | Crear showcase de botones × variantes × estados |
| 208 | `src/features/design-system/components/InputShowcase.tsx` | Crear showcase de inputs × variantes × estados |
| 209 | `src/features/design-system/components/SelectShowcase.tsx` | Crear showcase de selects × variantes × estados |
| 210 | `src/features/design-system/components/TextareaShowcase.tsx` | Crear showcase de textareas × estados |
| 211 | `src/features/design-system/components/CheckboxRadioSwitchShowcase.tsx` | Crear showcase de checkboxes, radios, switches |
| 212 | `src/features/design-system/components/BadgeShowcase.tsx` | Crear showcase de badges × variantes (incluyendo risk, urgency, attendance, grade) |
| 213 | `src/features/design-system/components/AlertShowcase.tsx` | Crear showcase de alerts + toasts |
| 214 | `src/features/design-system/components/TableShowcase.tsx` | Crear showcase de tablas completas con skeleton, empty, error, loading |
| 215 | `src/features/design-system/components/ModalShowcase.tsx` | Crear showcase de modales con diferentes contenidos |
| 216 | `src/features/design-system/components/PaginationShowcase.tsx` | Crear showcase de paginación en diferentes estados |
| 217 | `src/features/design-system/components/DropdownShowcase.tsx` | Crear showcase de dropdowns con iconos, divisores |
| 218 | `src/features/design-system/components/CardPanelShowcase.tsx` | Crear showcase de cards, paneles |
| 219 | `src/features/design-system/components/FormShowcase.tsx` | Crear showcase de formulario completo con validación |
| 220 | `src/features/design-system/components/DashboardShowcase.tsx` | Crear showcase de componentes de dashboard (RiskBar, PctBar, StatCard, badges semánticos, paleta de gráficos) |

**Criterios de aceptación**:
- [ ] Página accesible en `/design-system`
- [ ] Todos los tokens documentados visualmente
- [ ] Todos los componentes compartidos documentados
- [ ] Navegación lateral funcional
- [ ] `npm run typecheck && npm run lint` pasa sin errores

---

### Fase 17: Validación Final

**Objetivo**: Verificar que todo el sistema está migrado y no hay regresiones.

#### 17.1 Validación Técnica

```bash
npm run typecheck && npm run lint
```

#### 17.2 Validación Visual

- [ ] Navegar por todas las páginas del sistema
- [ ] Verificar que los colores se ven consistentes
- [ ] Verificar que los estados hover/focus/disabled funcionan
- [ ] Verificar que no hay regresiones visuales
- [ ] Verificar que los dashboards usan los nuevos tokens
- [ ] Verificar que todas las features usan tokens del design system
- [ ] Verificar que la página de Design System está completa y funcional

#### 17.3 Búsqueda de Colores Hardcoded Residuales

```bash
grep -r "bg-red-600\|bg-amber-400\|bg-emerald-500\|bg-blue-600\|bg-purple-500\|bg-rose-500\|bg-cyan-500\|bg-orange-600\|bg-indigo-600\|bg-slate-200\|text-slate-800\|border-slate-200" src/
```

- [ ] No quedan colores hardcoded de dashboards en el código
- [ ] No quedan colores hardcoded de features (academic, grading, institutions, etc.)
- [ ] Todos los colores usan tokens del design system

---

## 7. Validación

Después de **cada fase** de refactorización:

```bash
npm run typecheck && npm run lint
```

Verificación visual al finalizar cada fase:
- Navegar por las páginas afectadas
- Verificar que los colores se ven consistentes
- Verificar que los estados hover/focus/disabled funcionan
- Verificar que no hay regresiones visuales

Verificación final (Fase 17):
- Navegar por **todas** las páginas del sistema
- Ejecutar búsqueda de colores hardcoded residuales
- Verificar que la página de Design System está completa

---

## 8. Integración Futura

Esta estructura está diseñada para integrarse fácilmente con:
- **React**: Componentes funcionales con TypeScript
- **Tailwind CSS 4**: Tokens en `@theme` + utility classes
- **CSS Modules**: Si se migra en el futuro
- **Storybook**: La página de Design System puede convertirse en stories
- **Design tokens estándar**: Los valores en `design-tokens.ts` pueden exportarse a formato Style Dictionary si se necesita

---

## 9. Archivos Nuevos a Crear

| Archivo | Propósito |
|---|---|
| `src/app/styles/design-tokens.ts` | Constantes tipadas con todos los tokens |
| `src/features/design-system/index.ts` | Barrel export |
| `src/features/design-system/DesignSystemPage.tsx` | Página principal |
| `src/features/design-system/design-system.routes.ts` | Configuración de ruta |
| `src/features/design-system/components/DesignSystemSidebar.tsx` | Navegación lateral |
| `src/features/design-system/components/ColorTokens.tsx` | Showcase de colores |
| `src/features/design-system/components/TypographyTokens.tsx` | Showcase de tipografía |
| `src/features/design-system/components/SpacingTokens.tsx` | Showcase de spacing |
| `src/features/design-system/components/ButtonShowcase.tsx` | Showcase de botones |
| `src/features/design-system/components/InputShowcase.tsx` | Showcase de inputs |
| `src/features/design-system/components/SelectShowcase.tsx` | Showcase de selects |
| `src/features/design-system/components/TextareaShowcase.tsx` | Showcase de textareas |
| `src/features/design-system/components/CheckboxRadioSwitchShowcase.tsx` | Showcase de checkboxes/radios/switches |
| `src/features/design-system/components/BadgeShowcase.tsx` | Showcase de badges |
| `src/features/design-system/components/AlertShowcase.tsx` | Showcase de alerts/toasts |
| `src/features/design-system/components/TableShowcase.tsx` | Showcase de tablas |
| `src/features/design-system/components/ModalShowcase.tsx` | Showcase de modales |
| `src/features/design-system/components/PaginationShowcase.tsx` | Showcase de paginación |
| `src/features/design-system/components/DropdownShowcase.tsx` | Showcase de dropdowns |
| `src/features/design-system/components/CardPanelShowcase.tsx` | Showcase de cards/paneles |
| `src/features/design-system/components/FormShowcase.tsx` | Showcase de formulario completo |
| `src/features/design-system/components/DashboardShowcase.tsx` | Showcase de componentes de dashboard (RiskBar, PctBar, StatCard, badges semánticos, paleta de gráficos) |

---

## 10. Skills del Proyecto Aplicadas al Design System

> Las siguientes skills están instaladas en `.agents/skills/` y deben aplicarse durante toda la implementación.

---

### 10.1 Skill: `frontend-design`

**Ubicación**: `.agents/skills/frontend-design/SKILL.md`

**Propósito**: Crear interfaces frontend distintivas y de calidad production-grade, evitando estética genérica de IA.

**Aplicación en el Design System**:

| Aspecto | Directriz |
|---|---|
| **Tipografía** | El proyecto usa Inter (definido en `globals.css`). Mantener consistencia pero aplicar jerarquías claras con pesos variados (400-800) |
| **Color & Theme** | Usar CSS variables (`@theme`) para consistencia. Colores dominantes con acentos controlados. Evitar paletas tímidas distribuidas uniformemente |
| **Motion** | Las animaciones ya están definidas (`slide-up`, `fade-in`, `slide-down`, `shake`). Extender con transiciones suaves en hover/focus de componentes |
| **Composición espacial** | Layouts consistentes con spacing scale definido. Generous negative space en cards y modales |
| **Detalles visuales** | Sombras escalonadas (`shadow-sm` → `shadow-xl`). Bordes sutiles. Transiciones de color en hover |

**Reglas clave para componentes del Design System**:
- Cada componente debe tener una dirección estética intencional, no genérica
- Los estados hover/focus deben sorprender sutilmente (transición de color, elevación de sombra)
- La página de Design System debe ser visualmente memorable como referencia
- No usar colores saturados en exceso; mantener el tono sobrio académico/administrativo

---

### 10.2 Skill: `tailwind-css-patterns`

**Ubicación**: `.agents/skills/tailwind-css-patterns/SKILL.md`

**Propósito**: Patrones de estilizado utility-first con Tailwind CSS v4.1+.

**Aplicación en el Design System**:

#### Configuración de tema (`globals.css` — `@theme`)

```css
@theme {
  /* Tokens existentes (mantener) */
  --color-primary: #030213;
  --color-primary-hover: #1a1830;
  --color-primary-soft: #eef2ff;
  --color-primary-fg: #ffffff;

  /* Colores semánticos base */
  --color-success: #0f973d;
  --color-success-bg: #f0fdf4;
  --color-warning: #b45309;
  --color-warning-bg: #fffbeb;
  --color-danger: #b91c1c;
  --color-danger-bg: #fef2f2;
  --color-info: #1e40af;
  --color-info-bg: #eff6ff;

  /* Riesgo */
  --color-risk-high: #dc2626;
  --color-risk-high-bg: #fef2f2;
  --color-risk-high-soft: #fee2e2;
  --color-risk-moderate: #f59e0b;
  --color-risk-moderate-bg: #fffbeb;
  --color-risk-moderate-soft: #fef3c7;
  --color-risk-low: #10b981;
  --color-risk-low-bg: #ecfdf5;
  --color-risk-low-soft: #d1fae5;

  /* Urgencia */
  --color-urgency-critical: #dc2626;
  --color-urgency-high: #ea580c;
  --color-urgency-medium: #f59e0b;
  --color-urgency-low: #e2e8f0;

  /* Asistencia */
  --color-attendance-present: #16a34a;
  --color-attendance-present-bg: #f0fdf4;
  --color-attendance-absent: #dc2626;
  --color-attendance-absent-bg: #fef2f2;
  --color-attendance-late: #d97706;
  --color-attendance-late-bg: #fffbeb;
  --color-attendance-justified: #9333ea;
  --color-attendance-justified-bg: #faf5ff;

  /* Estado académico */
  --color-grade-high: #059669;
  --color-grade-high-bg: #d1fae5;
  --color-grade-medium: #d97706;
  --color-grade-medium-bg: #fef3c7;
  --color-grade-low: #dc2626;
  --color-grade-low-bg: #fee2e2;

  /* Paleta de gráficos */
  --color-chart-1: #2563eb;
  --color-chart-2: #10b981;
  --color-chart-3: #f59e0b;
  --color-chart-4: #a855f7;
  --color-chart-5: #f43f5e;
  --color-chart-6: #06b6d4;

  /* Neutros extendidos */
  --color-surface: #ffffff;
  --color-surface-secondary: #f8fafc;
  --color-border: #e2e8f0;
  --color-border-soft: #f1f5f9;
  --color-muted: #f1f5f9;
  --color-text: #0f172a;
  --color-text-secondary: #64748b;
  --color-text-muted: #94a3b8;
}
```

#### Patrones a seguir

| Patrón | Ejemplo |
|---|---|
| **Mobile-first** | Escribir base styles para mobile, agregar `sm:`, `md:`, `lg:` para pantallas mayores |
| **Composición de utilities** | Combinar múltiples utilities para estilos complejos en vez de `@apply` |
| **Extracción de componentes** | Extraer patrones repetidos en objetos className (patrón `styles.ts`) |
| **Arbitrary values con control** | Usar `bg-[#f3f3f5]` solo cuando no hay token disponible; preferir siempre tokens de `@theme` |
| **Consistencia de paleta** | Usar `slate-*` como base neutra en todo el proyecto; eliminar todas las referencias a `gray-*` |
| **Focus visible** | `focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2` en todos los interactivos |
| **Reduced motion** | Respetar `prefers-reduced-motion` (ya configurado en `globals.css`) |

#### Reglas de refactorización Tailwind

1. **Normalizar `gray-*` → `slate-*`**: SearchInput, Pagination, StudentTable, CustomMultiSelect
2. **Normalizar `blue-*` → `primary`**: SearchInput, Pagination, Spinner
3. **Normalizar `indigo-*` → `primary-*`**: CustomMultiSelect, TableRowOptions
4. **Eliminar valores arbitrary**: `bg-[#f3f3f5]` → `bg-muted` o token equivalente
5. **Agregar `transition-colors`**: Donde falte en hover states de botones y links

---

### 10.3 Skill: `react-best-practices`

**Ubicación**: `.agents/skills/react-best-practices/SKILL.md`

**Propósito**: Optimización de rendimiento React y Next.js (Vercel Engineering).

**Aplicación en el Design System**:

| Regla | Aplicación en componentes del DS |
|---|---|
| `bundle-barrel-imports` | Importar directamente de archivos fuente en showcases, no desde barrel files |
| `rerender-memo-with-default-value` | Hoist default non-primitive props (arrays, objects) a constantes fuera del componente |
| `rerender-functional-setstate` | Usar `setState(prev => ...)` en callbacks de componentes del Design System |
| `rerender-no-inline-components` | NO definir componentes dentro de los showcases; cada showcase es su propio componente |
| `rendering-hoist-jsx` | Hoist JSX estático (iconos, labels repetidos) fuera de los componentes |
| `rendering-conditional-render` | Usar ternario `? :` en vez de `&&` para condicionales (evita renderizar `0`) |
| `js-early-exit` | Return early de funciones en hooks de componentes |
| `js-set-map-lookups` | Usar `Set`/`Map` para lookups de O(1) en filtros de tablas |

#### Patrón para componentes showcase

```tsx
// Hoist constantes fuera del componente
const BUTTON_VARIANTS = ['primary', 'secondary', 'outline', 'ghost', 'danger', 'success'] as const;
const BUTTON_STATES = ['default', 'hover', 'focus', 'active', 'disabled', 'loading'] as const;

// Componente showcase memoizado
export const ButtonShowcase = memo(function ButtonShowcase() {
  return (
    <section>
      {BUTTON_VARIANTS.map(variant => (
        <div key={variant}>
          {BUTTON_STATES.map(state => (
            <Button key={state} variant={variant} state={state} />
          ))}
        </div>
      ))}
    </section>
  );
});
```

---

### 10.4 Skill: `accessibility`

**Ubicación**: `.agents/skills/accessibility/SKILL.md`

**Propósito**: Auditoría y mejora de accesibilidad web siguiendo WCAG 2.2.

**Aplicación en el Design System**:

#### Contraste de colores (1.4.3, 1.4.6)

| Combinación | Ratio | Cumple AA | Cumple AAA |
|---|---|---|---|
| `primary` (#030213) sobre `surface` (#ffffff) | 18.5:1 | Si | Si |
| `text` (#0f172a) sobre `surface` (#ffffff) | 15.4:1 | Si | Si |
| `text-secondary` (#64748b) sobre `surface` (#ffffff) | 4.6:1 | Si | No |
| `text-muted` (#94a3b8) sobre `surface` (#ffffff) | 2.8:1 | No | No |
| `danger` (#b91c1c) sobre `danger-bg` (#fef2f2) | 5.2:1 | Si | No |
| `success` (#0f973d) sobre `success-bg` (#f0fdf4) | 4.5:1 | Si | No |

> [!warning] Ajuste necesario
> `text-muted` (#94a3b8) no cumple AA para texto normal. Usar solo para placeholders y texto decorativo. Para texto legible, usar `text-secondary` (#64748b) como mínimo.

#### Target size (2.5.8) — WCAG 2.2

```css
/* Todos los botones e inputs deben cumplir mínimo 24×24px */
/* Recomendado: 44×44px para touch targets */
button, [role="button"], input, select, textarea {
  min-height: 24px; /* AA */
}
```

#### Focus visible (2.4.7)

```tsx
// Patrón de focus para todos los componentes interactivos
<button className="focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2">
```

#### ARIA en componentes

| Componente | ARIA requerido |
|---|---|
| Button | `aria-label` si solo tiene icono |
| Input | `aria-invalid`, `aria-describedby` (error/helper) |
| Select | `role="combobox"`, `aria-expanded`, `aria-controls` |
| Modal | `role="dialog"`, `aria-modal="true"`, `aria-labelledby` |
| Toast | `role="alert"`, `aria-live="polite"` |
| Table | `aria-label` o `aria-labelledby` |
| Pagination | `aria-label="Paginación"`, `aria-current="page"` |
| Checkbox | `aria-checked="mixed"` para indeterminate |

#### Checklist de accesibilidad por componente

- [ ] Contraste AA en todos los estados (default, hover, focus, disabled)
- [ ] Focus visible en todos los interactivos
- [ ] Target size mínimo 24×24px
- [ ] Labels asociados programáticamente a inputs
- [ ] Icon buttons con `aria-label`
- [ ] Error messages con `aria-describedby`
- [ ] Modales con focus trap
- [ ] Skip links en Layout (ya implementado)
- [ ] `prefers-reduced-motion` respetado (ya configurado)

---

### 10.5 Skill: `composition-patterns`

**Ubicación**: `.agents/skills/composition-patterns/SKILL.md`

**Propósito**: Patrones de composición React que escalan. Evitar proliferación de boolean props.

**Aplicación en el Design System**:

#### Patrón de variantes explícitas (no boolean props)

```tsx
// INCORRECTO: boolean props
<Button primary danger outline disabled loading />

// CORRECTO: variant como prop unica
<Button variant="primary" />
<Button variant="danger" />
<Button variant="outline" />
```

#### Compound Components para componentes complejos

```tsx
// Patrón para FormModal compuesto
const FormModal = {
  Provider: FormModalProvider,
  Frame: FormModalFrame,
  Header: FormModalHeader,
  Body: FormModalBody,
  Footer: FormModalFooter,
};

// Uso en Design System showcase
<FormModal.Provider>
  <FormModal.Frame>
    <FormModal.Header title="Editar usuario" />
    <FormModal.Body>{/* form fields */}</FormModal.Body>
    <FormModal.Footer>
      <Button variant="outline">Cancelar</Button>
      <Button variant="primary">Guardar</Button>
    </FormModal.Footer>
  </FormModal.Frame>
</FormModal.Provider>
```

#### React 19 APIs

```tsx
// React 19: ref como prop regular (no forwardRef)
function CustomInput({ ref, ...props }: Props & { ref?: React.Ref<HTMLInputElement> }) {
  return <input ref={ref} {...props} />;
}

// React 19: use() en vez de useContext()
const { state, actions } = use(ComposerContext);
```

---

### 10.6 Skill: `modular-patterns`

**Ubicación**: `.agents/skills/modular-patterns/SKILL.md`

**Propósito**: Patrón modular estandarizado del proyecto para feature modules.

**Aplicación en el Design System**:

El módulo `design-system` debe seguir el patrón canónico del proyecto:

```
src/features/design-system/
  index.ts                              # barrel export
  DesignSystemPage.tsx                  # page component (default export)
  design-system.routes.ts              # RoutesConfigItem[]
  components/
    ColorTokens.tsx
    TypographyTokens.tsx
    SpacingTokens.tsx
    ButtonShowcase.tsx
    InputShowcase.tsx
    SelectShowcase.tsx
    TextareaShowcase.tsx
    CheckboxRadioSwitchShowcase.tsx
    BadgeShowcase.tsx
    AlertShowcase.tsx
    TableShowcase.tsx
    ModalShowcase.tsx
    PaginationShowcase.tsx
    DropdownShowcase.tsx
    CardPanelShowcase.tsx
    FormShowcase.tsx
    DesignSystemSidebar.tsx
```

#### Configuración de ruta (patrón canónico)

```typescript
// design-system.routes.ts
import type { RoutesConfigItem } from "@app/routes.config";
import { lazy } from "react";

const DesignSystemPage = lazy(() => import("./DesignSystemPage"));

export const designSystemRoutes: RoutesConfigItem[] = [
  {
    path: "/design-system",
    element: <DesignSystemPage />,
    roles: ["admin"],
    permissions: [],
  } satisfies RoutesConfigItem,
];
```

#### Integración en `routes.config.ts`

```typescript
import { designSystemRoutes } from "@features/design-system";

export const appRoutes: RoutesConfigItem[] = [
  ...institutionRoutes,
  ...academicRoutes,
  // ... existing routes
  ...designSystemRoutes,
];
```

---

### 10.7 Skill: `typescript-advanced-types`

**Ubicación**: `.agents/skills/typescript-advanced-types/SKILL.md`

**Propósito**: Patrones avanzados de TypeScript.

**Aplicación en el Design System**:

#### Tipos para tokens de diseño

```typescript
// design-tokens.ts

export const COLORS = {
  primary: { DEFAULT: "#030213", hover: "#1a1830", soft: "#eef2ff", fg: "#ffffff" },
  success: { DEFAULT: "#0f973d", bg: "#f0fdf4" },
  warning: { DEFAULT: "#b45309", bg: "#fffbeb" },
  danger: { DEFAULT: "#b91c1c", bg: "#fef2f2" },
  info: { DEFAULT: "#1e40af", bg: "#eff6ff" },
  surface: { DEFAULT: "#ffffff", secondary: "#f8fafc" },
  border: { DEFAULT: "#e2e8f0", soft: "#f1f5f9" },
  muted: "#f1f5f9",
  text: { DEFAULT: "#0f172a", secondary: "#64748b", muted: "#94a3b8" },
  risk: {
    high: { DEFAULT: "#dc2626", bg: "#fef2f2", soft: "#fee2e2" },
    moderate: { DEFAULT: "#f59e0b", bg: "#fffbeb", soft: "#fef3c7" },
    low: { DEFAULT: "#10b981", bg: "#ecfdf5", soft: "#d1fae5" },
  },
  urgency: {
    critical: "#dc2626",
    high: "#ea580c",
    medium: "#f59e0b",
    low: "#e2e8f0",
  },
  attendance: {
    present: { DEFAULT: "#16a34a", bg: "#f0fdf4" },
    absent: { DEFAULT: "#dc2626", bg: "#fef2f2" },
    late: { DEFAULT: "#d97706", bg: "#fffbeb" },
    justified: { DEFAULT: "#9333ea", bg: "#faf5ff" },
  },
  grade: {
    high: { DEFAULT: "#059669", bg: "#d1fae5" },
    medium: { DEFAULT: "#d97706", bg: "#fef3c7" },
    low: { DEFAULT: "#dc2626", bg: "#fee2e2" },
  },
  chart: ["#2563eb", "#10b981", "#f59e0b", "#a855f7", "#f43f5e", "#06b6d4"],
} as const;

export type ColorToken = keyof typeof COLORS;
export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "success";
export type ComponentState = "default" | "hover" | "focus" | "active" | "disabled" | "loading" | "error" | "success";
```

#### Tipos para variantes de componentes

```typescript
// Tipos genéricos para showcases
interface ShowcaseProps<T extends string> {
  variant: T;
  state: ComponentState;
}

type ButtonShowcaseProps = ShowcaseProps<ButtonVariant>;
type InputShowcaseProps = ShowcaseProps<"default" | "error" | "success" | "disabled">;
```

---

### 10.8 Skill: `vite`

**Ubicación**: `.agents/skills/vite/SKILL.md`

**Propósito**: Configuración y optimización de Vite.

**Aplicación en el Design System**:

- La página de Design System usa `lazy()` para code-splitting (ya configurado en routes)
- Los assets del Design System (imágenes, iconos) deben optimizarse con el pipeline de Vite
- Verificar que `vite.config.ts` incluye `@tailwindcss/vite` plugin (ya configurado)
- Path aliases `@features/*` y `@shared/*` ya configurados para imports limpios

---

### 10.9 Skill: `seo`

**Ubicación**: `.agents/skills/seo/SKILL.md`

**Propósito**: Optimización SEO.

**Aplicación en el Design System**:

- La página de Design System es protegida (requiere auth), por lo que no necesita indexación
- No agregar a `sitemap.xml` ni permitir en `robots.txt`
- Meta tags: `<meta name="robots" content="noindex, nofollow" />` en la página

---

## 11. Flujo de Trabajo Integrado con Skills

```
┌─────────────────────────────────────────────────────────────────────┐
│                    IMPLEMENTACIÓN DESIGN SYSTEM                      │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  FASE 1: Foundation — Tokens y Componentes Compartidos              │
│  ├── tailwind-css-patterns → definir @theme en globals.css          │
│  │   (tokens base + risk + urgency + attendance + grade + chart)    │
│  ├── typescript-advanced-types → design-tokens.ts tipado            │
│  ├── accessibility → verificar contraste de colores                 │
│  └── shared/components → normalizar colores, fix bugs, mejoras      │
│                                                                      │
│  FASE 2: Auth Feature                                                │
│  └── auth/ → Login, LoginForm → tokens del design system            │
│                                                                      │
│  FASE 3: Students Feature                                            │
│  ├── students/ → StudentPage, StudentTable → tokens                 │
│  └── student.utils.ts → averageBadge, scoreBadge, statusBadge       │
│      → tokens (grade-*, attendance-*, risk-*)                       │
│                                                                      │
│  FASE 4: Dashboard Feature (5 sub-fases)                             │
│  ├── 4.1 dashboard/shared/ → constants.ts, PctBar → chart-* tokens  │
│  ├── 4.2 student-dashboard/ → attendance-*, grade-* tokens          │
│  ├── 4.3 teacher-dashboard/ → risk-*, urgency-* tokens              │
│  ├── 4.4 representative-dashboard/ → attendance-*, grade-* tokens   │
│  └── 4.5 director-dashboard/ → risk-*, urgency-*, chart-* tokens    │
│                                                                      │
│  FASE 5: IAM Feature                                                 │
│  └── iam/users/ → UsersFormModal refactor + tokens                  │
│                                                                      │
│  FASE 6: Profile Feature                                             │
│  └── profile/ → ProfilePage → tokens (surface, border-soft)         │
│                                                                      │
│  FASE 7: Institutions Feature (5 sub-módulos, 25 archivos)          │
│  ├── school-year/ → tokens                                          │
│  ├── academic-grade/ → tokens                                       │
│  ├── academic-level/ → tokens                                       │
│  ├── academic-sublevel/ → tokens                                    │
│  └── section/ → tokens                                              │
│                                                                      │
│  FASE 8: Academic Feature (7 sub-módulos, 38 archivos)              │
│  ├── academic-period/ → tokens                                      │
│  ├── class-schedule/ → tokens                                       │
│  ├── period-types/ → tokens                                         │
│  ├── subject/ → tokens                                              │
│  ├── subject-academic-config/ → tokens                              │
│  ├── subject-offering/ → tokens                                     │
│  └── teacher-subject-section/ → tokens                              │
│                                                                      │
│  FASE 9: Grading Feature (9 sub-módulos, 41 archivos)               │
│  ├── activity-types/ → tokens                                       │
│  ├── block-components/ → tokens                                     │
│  ├── evaluation-blocks/ → tokens                                    │
│  ├── evaluative-activities/ → tokens                                │
│  ├── grade-history/ → tokens                                        │
│  ├── gradebook/ → tokens (grade-*, attendance-*)                    │
│  ├── period-grade-summaries/ → tokens                               │
│  ├── qualitative-scales/ → tokens                                   │
│  └── student-notes/ → tokens                                        │
│                                                                      │
│  FASE 10: Attendance Feature (4 sub-módulos, 19 archivos)           │
│  ├── absence-type/ → tokens                                         │
│  ├── attendance/ → tokens                                           │
│  ├── attendance-status/ → tokens                                    │
│  └── take-attendance/ → tokens                                      │
│                                                                      │
│  FASE 11: Behavior Feature (4 sub-módulos, 18 archivos)             │
│  ├── behavior-evaluation/ → tokens                                  │
│  ├── conduct-incident/ → tokens                                     │
│  ├── incident-type/ → tokens                                        │
│  └── severity/ → tokens                                             │
│                                                                      │
│  FASE 12: Analytics Feature (4 sub-módulos, 12 archivos)            │
│  ├── early-alerts/ → tokens (risk-*, urgency-*)                     │
│  ├── model-evaluator/ → tokens (indigo → primary)                   │
│  ├── risk-scores/ → tokens (risk-*)                                 │
│  ├── scoring-config/ → tokens (risk-*, grade-*)                     │
│  └── analytics.utils.ts → tokens                                    │
│                                                                      │
│  FASE 13: Teacher Feature (1 archivo)                                │
│  └── teacher/TeacherSchedulePage.tsx → tokens                       │
│                                                                      │
│  FASE 14: Representative Feature (5 archivos)                       │
│  ├── 4 pages (limpias) → verificar                                  │
│  └── RepresentadoSelector.tsx → tokens                              │
│                                                                      │
│  FASE 15: Notifications Feature (1 archivo)                         │
│  └── NotificationDropdown.tsx → tokens                              │
│                                                                      │
│  FASE 16: Design System Page                                         │
│  ├── modular-patterns → estructura canónica del módulo              │
│  ├── frontend-design → dirección estética profesional               │
│  ├── composition-patterns → variantes explícitas, compound          │
│  ├── react-best-practices → memo, hoist, early return               │
│  └── accessibility → ARIA, focus, target size                       │
│                                                                      │
│  FASE 17: Validación Final                                           │
│  ├── vite → typecheck + lint + build                                │
│  ├── accessibility → testing checklist                              │
│  ├── frontend-design → revisión visual de consistencia              │
│  └── grep → búsqueda de colores hardcoded residuales                │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 12. Resumen de Entregables

1. [OK] **Diagnóstico visual** del estado actual del frontend (Seccion 1)
2. [OK] **Propuesta de paleta profesional** con justificacion (Seccion 2)
3. [OK] **Definicion de tokens de diseno** (Seccion 3)
4. [OK] **Plan para pagina de Design System / UI Kit** (Seccion 5)
5. [OK] **Plan de refactorización por fases** organizado por feature (Seccion 6)
   - Fase 1: Foundation (tokens + shared components, 26 tareas)
   - Fase 2: Auth Feature (2 tareas)
   - Fase 3: Students Feature (3 tareas)
   - Fase 4: Dashboard Feature (9 tareas en 5 sub-fases)
   - Fase 5: IAM Feature (1 tarea)
   - Fase 6: Profile Feature (1 tarea)
   - Fase 7: Institutions Feature (25 archivos, 5 sub-módulos)
   - Fase 8: Academic Feature (38 archivos, 7 sub-módulos)
   - Fase 9: Grading Feature (41 archivos, 9 sub-módulos)
   - Fase 10: Attendance Feature (19 archivos, 4 sub-módulos)
   - Fase 11: Behavior Feature (18 archivos, 4 sub-módulos)
   - Fase 12: Analytics Feature (12 archivos, 4 sub-módulos + utils)
   - Fase 13: Teacher Feature (1 archivo)
   - Fase 14: Representative Feature (5 archivos)
   - Fase 15: Notifications Feature (1 archivo)
   - Fase 16: Design System Page (21 tareas)
   - Fase 17: Validación Final
6. [OK] **Skills del proyecto aplicadas** al Design System (Seccion 10)
7. [OK] **Flujo de trabajo integrado** con todas las skills (Seccion 11)
