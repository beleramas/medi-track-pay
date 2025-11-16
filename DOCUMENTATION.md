# Documentación Técnica - BEPAMED

## 📋 Tabla de Contenidos

1. [Descripción General](#descripción-general)
2. [Stack Tecnológico](#stack-tecnológico)
3. [Estructura del Proyecto](#estructura-del-proyecto)
4. [Arquitectura de la Aplicación](#arquitectura-de-la-aplicación)
5. [Componentes Principales](#componentes-principales)
6. [Módulos y Funcionalidades](#módulos-y-funcionalidades)
7. [Base de Datos](#base-de-datos)
8. [Autenticación y Seguridad](#autenticación-y-seguridad)
9. [Configuración y Deployment](#configuración-y-deployment)
10. [Guías de Desarrollo](#guías-de-desarrollo)

---

## 📖 Descripción General

**BEPAMED** es una plataforma SaaS (Software as a Service) potenciada por inteligencia artificial diseñada específicamente para profesionales de la salud en Chile. La aplicación permite a los médicos gestionar sus honorarios médicos, finanzas y contabilidad de manera centralizada y automatizada.

### Características Principales

- **Asistente de IA**: Chat integrado que responde preguntas sobre gestión, finanzas y contabilidad médica
- **Gestión de Prestaciones**: Registro y seguimiento de servicios médicos con múltiples clínicas
- **Dashboard Inteligente**: Visualizaciones en tiempo real con análisis automático
- **Finanzas y Contabilidad**: Módulo completo con flujo de caja, ingresos/egresos e impuestos
- **Integraciones**: Conexión con SII, bancos e Isapres (en desarrollo)
- **Responsive Design**: Optimizado para desktop, tablet y móvil

### Público Objetivo

Médicos chilenos que trabajan en múltiples clínicas y necesitan:
- Trazabilidad completa de sus honorarios
- Gestión centralizada de finanzas personales
- Análisis contable automatizado
- Asistencia inteligente para toma de decisiones

---

## 🛠 Stack Tecnológico

### Frontend

| Tecnología | Versión | Propósito |
|-----------|---------|-----------|
| **React** | 18.3.1 | Framework principal de UI |
| **TypeScript** | 5.8.3 | Lenguaje de programación con tipado estático |
| **Vite** | 5.4.19 | Build tool y dev server |
| **React Router DOM** | 6.30.1 | Enrutamiento de la aplicación |
| **Tailwind CSS** | 3.4.17 | Framework de estilos utility-first |
| **shadcn/ui** | - | Biblioteca de componentes UI basada en Radix UI |
| **Recharts** | 2.15.4 | Librería para gráficos y visualizaciones |
| **date-fns** | 3.6.0 | Manipulación y formateo de fechas |
| **React Hook Form** | 7.61.1 | Gestión de formularios |
| **Zod** | 3.25.76 | Validación de esquemas |
| **TanStack Query** | 5.83.0 | Gestión de estado del servidor y caché |

### Backend y Servicios

| Servicio | Propósito |
|----------|-----------|
| **Supabase** | Backend as a Service (BaaS) |
| - Authentication | Autenticación de usuarios |
| - PostgreSQL | Base de datos relacional |
| - Row Level Security (RLS) | Seguridad a nivel de fila |
| - Real-time | Actualizaciones en tiempo real |

### Integraciones Externas

| Servicio | Estado | Propósito |
|----------|--------|-----------|
| **OpenAI API** | Opcional | Asistente de IA (requiere API key) |
| **Vercel** | Producción | Hosting y deployment |

### Herramientas de Desarrollo

- **ESLint**: Linter para JavaScript/TypeScript
- **PostCSS**: Procesador de CSS
- **Autoprefixer**: Prefijos CSS automáticos
- **TypeScript ESLint**: Reglas de linting para TypeScript

---

## 📁 Estructura del Proyecto

```
medi-track-pay/
├── public/                    # Archivos estáticos
│   ├── favicon.ico
│   ├── favicon.svg
│   └── placeholder.svg
│
├── src/
│   ├── assets/               # Recursos multimedia
│   │   └── hero-medical.jpg
│   │
│   ├── components/           # Componentes React
│   │   ├── ui/              # Componentes UI base (shadcn/ui)
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   └── ... (40+ componentes)
│   │   │
│   │   ├── AddPrestacionDialog.tsx
│   │   ├── AIChat.tsx        # Chat de IA integrado
│   │   ├── AICopilotSection.tsx
│   │   ├── BepamedBankTab.tsx
│   │   ├── CalendarioTab.tsx
│   │   ├── ChatAnimation.tsx # Animación del chat en landing
│   │   ├── ClinicasTab.tsx
│   │   ├── ConexionesTab.tsx
│   │   ├── DashboardSidebar.tsx
│   │   ├── FinanzasTab.tsx   # Módulo de finanzas
│   │   ├── PrestacionesTab.tsx
│   │   ├── PrestacionesTable.tsx
│   │   ├── PrestacionesCharts.tsx
│   │   └── ... (30+ componentes)
│   │
│   ├── hooks/                # Custom hooks
│   │   ├── useAuth.tsx       # Hook de autenticación
│   │   ├── use-mobile.tsx
│   │   └── use-toast.ts
│   │
│   ├── integrations/         # Integraciones externas
│   │   └── supabase/
│   │       ├── client.ts     # Cliente de Supabase
│   │       └── types.ts      # Tipos TypeScript
│   │
│   ├── lib/                  # Utilidades
│   │   └── utils.ts          # Funciones helper
│   │
│   ├── pages/                # Páginas principales
│   │   ├── Index.tsx         # Landing page
│   │   ├── Auth.tsx          # Página de autenticación
│   │   ├── Dashboard.tsx     # Dashboard principal
│   │   ├── Profile.tsx
│   │   └── NotFound.tsx
│   │
│   ├── App.tsx               # Componente raíz
│   ├── App.css
│   ├── main.tsx              # Punto de entrada
│   ├── index.css             # Estilos globales
│   └── vite-env.d.ts
│
├── supabase/                 # Configuración de Supabase
│   ├── config.toml
│   └── migrations/
│       └── *.sql
│
├── .gitignore
├── components.json           # Configuración de shadcn/ui
├── eslint.config.js
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.ts        # Configuración de Tailwind
├── tsconfig.json             # Configuración de TypeScript
├── tsconfig.app.json
├── tsconfig.node.json
├── vercel.json               # Configuración de Vercel
├── vite.config.ts            # Configuración de Vite
│
└── Documentación/
    ├── DOCUMENTATION.md      # Este archivo
    ├── DEPLOYMENT.md         # Guía de deployment
    ├── AI_CHAT_SETUP.md      # Configuración del chat de IA
    ├── SUPABASE_MIGRATIONS.md
    ├── SUPABASE_EMAIL_CONFIRMATION.md
    └── VERCEL_ENV_SETUP.md
```

---

## 🏗 Arquitectura de la Aplicación

### Flujo de Datos

```
┌─────────────────┐
│   Landing Page  │  (Público - Index.tsx)
│   (Index.tsx)   │
└────────┬────────┘
         │
         │ Usuario hace click en "Iniciar Sesión"
         ▼
┌─────────────────┐
│  Auth Page      │  (Auth.tsx)
│  - Login        │
│  - Sign Up      │
└────────┬────────┘
         │
         │ Autenticación exitosa (Supabase)
         ▼
┌─────────────────┐
│   Dashboard     │  (Dashboard.tsx)
│   - Sidebar     │
│   - Main Content│
│   - AI Chat     │
└────────┬────────┘
         │
         ├──► PrestacionesTab ──► Supabase (prestaciones)
         ├──► FinanzasTab ──► Calcula desde prestaciones
         ├──► CalendarioTab ──► Gestión de agenda
         ├──► AIChat ──► OpenAI API (opcional)
         └──► Otros módulos...
```

### Patrones de Diseño

1. **Component-Based Architecture**: Componentes reutilizables y modulares
2. **Custom Hooks**: Lógica reutilizable encapsulada en hooks
3. **Context API**: Estado global para autenticación (`AuthProvider`)
4. **React Query**: Gestión de estado del servidor y caché
5. **Composition Pattern**: Componentes compuestos para flexibilidad

### Estado de la Aplicación

- **Estado Local**: `useState` para estado de componentes
- **Estado Global**: `useAuth` hook para autenticación
- **Estado del Servidor**: TanStack Query para datos de Supabase
- **Estado de UI**: shadcn/ui components con estado interno

---

## 🧩 Componentes Principales

### Páginas (Pages)

#### `Index.tsx` - Landing Page
Página pública de marketing que incluye:
- Hero section
- Estadísticas
- Cómo funciona
- Características
- Testimonios
- Precios
- CTA

#### `Auth.tsx` - Autenticación
Maneja login y registro de usuarios:
- Formulario de login
- Formulario de registro
- Integración con Supabase Auth
- Manejo de errores

#### `Dashboard.tsx` - Dashboard Principal
Componente contenedor que:
- Renderiza el sidebar de navegación
- Muestra diferentes tabs según sección activa
- Integra el chat de IA
- Gestiona estado de prestaciones

### Componentes de Módulos

#### `PrestacionesTab.tsx`
Módulo principal para gestión de prestaciones:
- Cards de resumen (total, pendientes, pagadas)
- Filtros por período
- Búsqueda
- Tabla de prestaciones
- Acciones: agregar, editar, eliminar, importar CSV

#### `FinanzasTab.tsx`
Módulo de finanzas y contabilidad:
- Cards de métricas (ingresos, egresos, flujo de caja, impuestos)
- Gráficos de flujo de caja mensual
- Comparación ingresos vs egresos
- Análisis de impuestos
- Gestión de gastos

#### `AIChat.tsx`
Chat de asistente de IA:
- Botón flotante
- Interfaz de chat (Sheet)
- Integración con OpenAI API (opcional)
- Respuestas contextuales basadas en sección activa
- Historial de mensajes

#### `CalendarioTab.tsx`
Agenda médica:
- Vista de calendario
- Gestión de citas
- Integración con prestaciones

#### `BepamedBankTab.tsx`
Servicios financieros:
- Mockup de tarjeta de débito
- Información de servicios
- Gestión patrimonial

### Componentes de UI Base

Todos los componentes en `src/components/ui/` son de shadcn/ui, basados en Radix UI:
- Accesibles (ARIA)
- Personalizables
- Type-safe
- Composición flexible

---

## 📦 Módulos y Funcionalidades

### 1. Prestaciones

**Ruta**: `/dashboard` → Sección "Prestaciones"

**Funcionalidades**:
- ✅ Agregar prestación manualmente
- ✅ Editar prestación existente
- ✅ Eliminar prestación
- ✅ Importar desde CSV
- ✅ Filtrar por período (mes, año, todo)
- ✅ Buscar por institución o tipo
- ✅ Ver detalles de prestación
- ✅ Estados: Pendiente, Bonificada, Pagada

**Componentes relacionados**:
- `PrestacionesTab.tsx`
- `PrestacionesTable.tsx`
- `AddPrestacionDialog.tsx`
- `EditPrestacionDialog.tsx`
- `ImportCSVDialog.tsx`
- `PrestacionDetailDialog.tsx`

### 2. Estadísticas

**Ruta**: `/dashboard` → Sección "Estadísticas"

**Funcionalidades**:
- ✅ Gráfico de facturación mensual
- ✅ Distribución por clínica
- ✅ Estadísticas de prestaciones
- ✅ Análisis de ingresos
- ✅ Filtros por período

**Componentes relacionados**:
- `PrestacionesStats.tsx`
- `PrestacionesCharts.tsx`

### 3. Finanzas y Contabilidad

**Ruta**: `/dashboard` → Sección "Finanzas y Contabilidad"

**Funcionalidades**:
- ✅ Dashboard financiero con métricas clave
- ✅ Gráfico de flujo de caja mensual
- ✅ Comparación ingresos vs egresos
- ✅ Análisis de impuestos
- ✅ Registro de gastos
- ✅ Cálculo automático de margen bruto

**Componentes relacionados**:
- `FinanzasTab.tsx`

### 4. Calendario

**Ruta**: `/dashboard` → Sección "Calendario"

**Funcionalidades**:
- ✅ Vista de calendario mensual
- ✅ Gestión de citas
- ✅ Integración con prestaciones

**Componentes relacionados**:
- `CalendarioTab.tsx`

### 5. Clínicas

**Ruta**: `/dashboard` → Sección "Clínicas"

**Funcionalidades**:
- ✅ Lista de clínicas asociadas
- ✅ Estadísticas por clínica
- ✅ Configuración de formatos

**Componentes relacionados**:
- `ClinicasTab.tsx`

### 6. Conexiones

**Ruta**: `/dashboard` → Sección "Conexiones"

**Funcionalidades**:
- 🔄 Integración con SII (en desarrollo)
- 🔄 Integración con bancos (en desarrollo)
- 🔄 Integración con Isapres (en desarrollo)

**Componentes relacionados**:
- `ConexionesTab.tsx`

### 7. BEPAMED Bank

**Ruta**: `/dashboard` → Sección "BEPAMED Bank"

**Funcionalidades**:
- ✅ Información de servicios financieros
- ✅ Gestión patrimonial
- ✅ Fondos de inversión
- ✅ Club deals

**Componentes relacionados**:
- `BepamedBankTab.tsx`

### 8. Reportes

**Ruta**: `/dashboard` → Sección "Reportes"

**Funcionalidades**:
- ✅ Generación de reportes contables
- ✅ Exportación de datos
- ✅ Reportes estadísticos

**Componentes relacionados**:
- `ReportesTab.tsx`

### 9. Perfil

**Ruta**: `/dashboard` → Sección "Perfil"

**Funcionalidades**:
- ✅ Edición de datos personales
- ✅ Gestión de clínicas asociadas
- ✅ Datos bancarios

**Componentes relacionados**:
- `PerfilTab.tsx`

### 10. Asistente de IA

**Ruta**: Botón flotante en todas las secciones del dashboard

**Funcionalidades**:
- ✅ Chat contextual basado en sección activa
- ✅ Respuestas sobre funcionalidades del app
- ✅ Integración con OpenAI API (opcional)
- ✅ Respuestas mock si no hay API key

**Componentes relacionados**:
- `AIChat.tsx`

---

## 🗄 Base de Datos

### Esquema de Base de Datos (Supabase PostgreSQL)

#### Tabla: `profiles`

Almacena información del perfil de usuario.

```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  email TEXT,
  full_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Políticas RLS**:
- Usuarios solo pueden leer/editar su propio perfil

#### Tabla: `prestaciones`

Almacena las prestaciones médicas.

```sql
CREATE TABLE prestaciones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  fecha DATE NOT NULL,
  institucion TEXT NOT NULL,
  tipo_prestacion TEXT NOT NULL,
  monto DECIMAL(10, 2) NOT NULL,
  estado TEXT NOT NULL CHECK (estado IN ('pendiente', 'bonificada', 'pagada')),
  fecha_pago_estimada DATE,
  notas TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Políticas RLS**:
- Usuarios solo pueden ver/editar sus propias prestaciones
- INSERT, SELECT, UPDATE, DELETE protegidos por RLS

**Índices**:
- `idx_prestaciones_user_id` en `user_id`
- `idx_prestaciones_fecha` en `fecha`
- `idx_prestaciones_estado` en `estado`

### Migraciones

Las migraciones de Supabase se encuentran en:
```
supabase/migrations/
```

Para aplicar migraciones en producción, ver: `SUPABASE_MIGRATIONS.md`

---

## 🔐 Autenticación y Seguridad

### Autenticación con Supabase

**Flujo de Autenticación**:

1. Usuario se registra → `signUp(email, password)`
2. Supabase envía email de confirmación (configurable)
3. Usuario confirma email
4. Usuario inicia sesión → `signIn(email, password)`
5. Se crea sesión y token JWT
6. Token se almacena en localStorage
7. Cliente de Supabase valida token en cada request

### Row Level Security (RLS)

Todas las tablas tienen RLS habilitado:

```sql
-- Ejemplo para prestaciones
ALTER TABLE prestaciones ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can only see their own prestaciones"
  ON prestaciones FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can only insert their own prestaciones"
  ON prestaciones FOR INSERT
  WITH CHECK (auth.uid() = user_id);
```

### Validación de Variables de Entorno

El cliente de Supabase valida que las variables de entorno estén definidas:

```typescript
// src/integrations/supabase/client.ts
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Missing Supabase environment variables");
}
```

---

## ⚙️ Configuración y Deployment

### Variables de Entorno

Crear archivo `.env.local`:

```env
VITE_SUPABASE_URL=tu_url_de_supabase
VITE_SUPABASE_PUBLISHABLE_KEY=tu_clave_publica
VITE_OPENAI_API_KEY=tu_clave_de_openai (opcional)
```

### Desarrollo Local

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# El servidor corre en http://localhost:8081
```

### Build para Producción

```bash
# Build de producción
npm run build

# Preview del build
npm run preview
```

### Deployment en Vercel

1. Conectar repositorio de GitHub a Vercel
2. Configurar variables de entorno en Vercel:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
   - `VITE_OPENAI_API_KEY` (opcional)
3. Vercel detecta automáticamente cambios en `main`
4. Cada push genera un nuevo deployment

**Ver guías detalladas**:
- `DEPLOYMENT.md` - Guía completa de deployment
- `VERCEL_ENV_SETUP.md` - Configuración de variables en Vercel

### Configuración de Supabase

1. Crear proyecto en Supabase
2. Ejecutar migraciones SQL (ver `SUPABASE_MIGRATIONS.md`)
3. Configurar políticas RLS
4. Configurar autenticación (email confirmation opcional)

**Ver guías**:
- `SUPABASE_MIGRATIONS.md` - Scripts SQL para migraciones
- `SUPABASE_EMAIL_CONFIRMATION.md` - Configuración de email

---

## 🚀 Guías de Desarrollo

### Agregar un Nuevo Módulo

1. **Crear componente del módulo**:
   ```typescript
   // src/components/MiNuevoTab.tsx
   export const MiNuevoTab = () => {
     return (
       <div>
         {/* Contenido del módulo */}
       </div>
     );
   };
   ```

2. **Agregar al sidebar**:
   ```typescript
   // src/components/DashboardSidebar.tsx
   {
     title: "Mi Nuevo Módulo",
     icon: MiIcono,
     value: "mi-nuevo-modulo",
   }
   ```

3. **Integrar en Dashboard**:
   ```typescript
   // src/pages/Dashboard.tsx
   import { MiNuevoTab } from "@/components/MiNuevoTab";
   
   {activeSection === "mi-nuevo-modulo" && (
     <MiNuevoTab />
   )}
   ```

### Agregar una Nueva Tabla en Supabase

1. **Crear migración SQL**:
   ```sql
   -- supabase/migrations/YYYYMMDD_nombre_migracion.sql
   CREATE TABLE mi_tabla (
     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
     -- otros campos
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );
   
   ALTER TABLE mi_tabla ENABLE ROW LEVEL SECURITY;
   
   CREATE POLICY "Users can only see their own rows"
     ON mi_tabla FOR SELECT
     USING (auth.uid() = user_id);
   ```

2. **Aplicar migración en producción**:
   - Ejecutar SQL en Supabase Dashboard → SQL Editor
   - O usar CLI de Supabase

3. **Actualizar tipos TypeScript**:
   ```typescript
   // src/integrations/supabase/types.ts
   export interface MiTabla {
     id: string;
     user_id: string;
     // otros campos
     created_at: string;
   }
   ```

### Agregar un Nuevo Componente UI

Usar shadcn/ui CLI:

```bash
npx shadcn-ui@latest add [component-name]
```

O crear manualmente basándose en componentes existentes en `src/components/ui/`.

### Mejores Prácticas

1. **TypeScript**: Siempre tipar props y estados
2. **Componentes**: Mantener componentes pequeños y reutilizables
3. **Hooks**: Extraer lógica compleja a custom hooks
4. **Estilos**: Usar Tailwind CSS, evitar CSS inline cuando sea posible
5. **Responsive**: Usar breakpoints de Tailwind (`sm:`, `md:`, `lg:`)
6. **Accesibilidad**: Usar componentes de shadcn/ui que ya son accesibles
7. **Performance**: Usar `useMemo` y `useCallback` cuando sea necesario
8. **Errores**: Manejar errores con try/catch y mostrar mensajes al usuario

### Estructura de Commits

```
feat: Agregar nueva funcionalidad
fix: Corregir bug
docs: Actualizar documentación
style: Cambios de formato
refactor: Refactorización de código
test: Agregar tests
chore: Tareas de mantenimiento
```

---

## 📚 Recursos Adicionales

### Documentación Externa

- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Supabase Docs](https://supabase.com/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [shadcn/ui](https://ui.shadcn.com/)
- [Vite](https://vitejs.dev/)
- [React Router](https://reactrouter.com/)

### Documentación Interna

- `DEPLOYMENT.md` - Guía completa de deployment
- `AI_CHAT_SETUP.md` - Configuración del chat de IA
- `SUPABASE_MIGRATIONS.md` - Scripts SQL
- `SUPABASE_EMAIL_CONFIRMATION.md` - Configuración de email
- `VERCEL_ENV_SETUP.md` - Variables de entorno en Vercel

---

## 📝 Notas Finales

### Estado del Proyecto

- ✅ **MVP Completo**: Funcionalidades core implementadas
- ✅ **Landing Page**: Diseño responsive y moderno
- ✅ **Dashboard**: Módulos principales funcionando
- ✅ **Autenticación**: Integrada con Supabase
- ✅ **Base de Datos**: Esquema y RLS configurados
- ✅ **Deployment**: Configurado en Vercel
- 🔄 **Integraciones**: SII, Bancos, Isapres (en desarrollo)
- 🔄 **AI Chat**: Funcional con OpenAI API (opcional)

### Próximos Pasos Sugeridos

1. Implementar integraciones con SII, bancos e Isapres
2. Mejorar el sistema de notificaciones
3. Agregar más visualizaciones y reportes
4. Optimizar performance y carga de datos
5. Agregar tests unitarios y de integración
6. Mejorar accesibilidad (WCAG 2.1)
7. Internacionalización (i18n) si es necesario

---

**Última actualización**: Diciembre 2024  
**Versión**: 1.0.0  
**Mantenido por**: Equipo BEPAMED

