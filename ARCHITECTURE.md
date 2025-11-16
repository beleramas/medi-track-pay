# Arquitectura y Mapa de Estructura - BEPAMED

## 🗺 Mapa Visual de la Aplicación

```
┌─────────────────────────────────────────────────────────────────┐
│                         BEPAMED SaaS                             │
└─────────────────────────────────────────────────────────────────┘
                              │
                ┌─────────────┴─────────────┐
                │                           │
        ┌───────▼────────┐          ┌───────▼────────┐
        │  Landing Page  │          │  Dashboard     │
        │   (Público)    │          │  (Privado)     │
        └───────┬────────┘          └───────┬────────┘
                │                           │
    ┌───────────┼───────────┐               │
    │           │           │               │
┌───▼───┐  ┌───▼───┐  ┌───▼───┐     ┌───────┴──────────────┐
│ Hero  │  │ Stats │  │Features│     │  Sidebar Navigation │
└───────┘  └───────┘  └────────┘     └───────┬──────────────┘
                                              │
                    ┌─────────────────────────┼─────────────────────────┐
                    │                         │                         │
            ┌───────▼────────┐        ┌───────▼────────┐       ┌───────▼────────┐
            │ Prestaciones   │        │ Finanzas       │       │ Calendario     │
            │ Tab            │        │ Tab            │       │ Tab            │
            └───────┬────────┘        └───────┬────────┘       └───────┬────────┘
                    │                         │                         │
        ┌───────────┼───────────┐     ┌───────┼───────┐                 │
        │           │           │     │       │       │                 │
    ┌───▼───┐  ┌───▼───┐  ┌───▼───┐ │  ┌───▼───┐ ┌─▼───┐         ┌─────▼─────┐
    │ Table │  │ Charts│  │ Stats │ │  │ Cash  │ │Taxes│         │ Calendar  │
    │       │  │       │  │       │ │  │ Flow  │ │     │         │ View      │
    └───────┘  └───────┘  └───────┘ │  └───────┘ └─────┘         └───────────┘
                                    │
                            ┌───────┴───────┐
                            │               │
                    ┌───────▼───────┐ ┌─────▼─────┐
                    │ Income vs     │ │ Expenses  │
                    │ Expenses      │ │ Manager   │
                    └───────────────┘ └───────────┘

                    ┌───────────────────────────────┐
                    │      AI Chat (Floating)        │
                    │  - Contextual Responses        │
                    │  - OpenAI Integration          │
                    └───────────────────────────────┘
```

## 🔄 Flujo de Datos

### Autenticación

```
Usuario
  │
  ├─► Registro → Supabase Auth → Email Confirmation
  │                                    │
  │                                    ▼
  └─► Login → Supabase Auth → JWT Token → LocalStorage
                                          │
                                          ▼
                                    AuthProvider
                                          │
                                          ▼
                                    Dashboard Access
```

### Gestión de Prestaciones

```
Dashboard
  │
  ├─► PrestacionesTab
  │     │
  │     ├─► fetchPrestaciones() → Supabase Query
  │     │                           │
  │     │                           ▼
  │     │                    RLS Policy Check
  │     │                           │
  │     │                           ▼
  │     │                    Return Data
  │     │                           │
  │     │                           ▼
  │     └─► setPrestaciones() ←─────┘
  │
  ├─► AddPrestacionDialog
  │     │
  │     └─► insert() → Supabase Insert
  │                       │
  │                       ▼
  │                 RLS Policy Check
  │                       │
  │                       ▼
  │                 Insert Row
  │                       │
  │                       ▼
  │                 Refresh List
  │
  └─► PrestacionesTable
        │
        ├─► Edit → EditPrestacionDialog → update()
        ├─► Delete → AlertDialog → delete()
        └─► View → PrestacionDetailDialog
```

### Chat de IA

```
Usuario escribe mensaje
  │
  ▼
AIChat Component
  │
  ├─► Si hay VITE_OPENAI_API_KEY:
  │     │
  │     ├─► Construir contexto (prestaciones, sección activa)
  │     │
  │     ├─► Llamar OpenAI API
  │     │
  │     └─► Mostrar respuesta
  │
  └─► Si NO hay API key:
        │
        └─► Mostrar respuesta mock contextual
```

## 📦 Estructura de Componentes por Módulo

### Módulo: Prestaciones

```
PrestacionesTab (Container)
├── PrestacionesStats (Summary Cards)
├── Filters & Search
├── PrestacionesTable (Data Table)
│   ├── PrestacionRow
│   │   ├── EditPrestacionDialog
│   │   ├── PrestacionDetailDialog
│   │   └── Delete Action
│   └── Add Button
│       └── AddPrestacionDialog
└── ImportCSVDialog
```

### Módulo: Finanzas

```
FinanzasTab (Container)
├── Summary Cards
│   ├── Total Income
│   ├── Total Expenses
│   ├── Cash Flow
│   └── Taxes
├── Charts Section
│   ├── Monthly Cash Flow (Line Chart)
│   ├── Income vs Expenses (Bar Chart)
│   └── Tax Distribution (Pie Chart)
└── Expenses Manager
    ├── Expenses List
    └── Add Expense Dialog
```

### Módulo: Dashboard Principal

```
Dashboard (Main Container)
├── SidebarProvider
│   ├── DashboardSidebar
│   │   ├── Menu Groups
│   │   │   ├── Contabilidad
│   │   │   ├── Gestión
│   │   │   ├── Servicios
│   │   │   └── Configuración
│   │   └── Active Section State
│   │
│   └── SidebarInset
│       ├── Header
│       │   ├── NotificationsBell
│       │   └── Logout Button
│       │
│       ├── Main Content (Conditional Rendering)
│       │   ├── PrestacionesTab (if activeSection === "prestaciones")
│       │   ├── FinanzasTab (if activeSection === "finanzas")
│       │   ├── CalendarioTab (if activeSection === "calendario")
│       │   └── ... (otros módulos)
│       │
│       └── AIChat (Floating Button + Sheet)
│           ├── Chat Interface
│           ├── Message History
│           └── OpenAI Integration
```

## 🎨 Sistema de Diseño

### Colores (Tailwind Config)

```typescript
colors: {
  primary: {
    // Azul principal de BEPAMED
    DEFAULT: "hsl(var(--primary))",
    foreground: "hsl(var(--primary-foreground))",
  },
  secondary: {
    // Gris/neutro
    DEFAULT: "hsl(var(--secondary))",
    foreground: "hsl(var(--secondary-foreground))",
  },
  // ... otros colores
}
```

### Breakpoints Responsive

```typescript
sm: '640px'   // Mobile landscape
md: '768px'   // Tablet
lg: '1024px'  // Desktop
xl: '1280px'  // Large desktop
2xl: '1536px' // Extra large
```

### Componentes UI Base (shadcn/ui)

```
ui/
├── button.tsx          → Botones (primary, secondary, outline, ghost)
├── card.tsx            → Cards contenedores
├── dialog.tsx          → Modales
├── input.tsx           → Inputs de formulario
├── select.tsx          → Selects dropdown
├── table.tsx           → Tablas de datos
├── tabs.tsx            → Pestañas
├── chart.tsx           → Contenedor de gráficos
├── sheet.tsx           → Paneles laterales (usado en AI Chat)
└── ... (40+ componentes más)
```

## 🔌 Integraciones

### Supabase

```
src/integrations/supabase/
├── client.ts
│   └── supabase (Singleton instance)
│       ├── auth
│       ├── from('table')
│       └── storage
│
└── types.ts
    └── TypeScript interfaces
        ├── Database
        ├── Prestacion
        └── Profile
```

### OpenAI (Opcional)

```
AIChat Component
  │
  ├─► Check: VITE_OPENAI_API_KEY exists?
  │     │
  │     ├─► YES: Real API calls
  │     │     │
  │     │     └─► fetch('https://api.openai.com/v1/chat/completions')
  │     │
  │     └─► NO: Mock responses
  │           │
  │           └─► Contextual mock based on activeSection
```

## 📊 Estado y Gestión de Datos

### Estado Local (useState)

```typescript
// Dashboard.tsx
const [prestaciones, setPrestaciones] = useState<Prestacion[]>([]);
const [activeSection, setActiveSection] = useState<string>("prestaciones");
const [periodoFiltro, setPeriodoFiltro] = useState<string>("all");
```

### Estado Global (Context)

```typescript
// AuthProvider (useAuth hook)
const { user, signIn, signOut, loading } = useAuth();
```

### Estado del Servidor (TanStack Query)

```typescript
// Configurado en App.tsx
const queryClient = new QueryClient();

// Uso en componentes:
// - Caché automático
// - Refetch on focus
// - Optimistic updates
```

## 🛡 Seguridad

### Row Level Security (RLS)

```
Supabase Database
  │
  ├─► Table: prestaciones
  │     │
  │     └─► RLS Policies:
  │           ├─► SELECT: auth.uid() = user_id
  │           ├─► INSERT: auth.uid() = user_id
  │           ├─► UPDATE: auth.uid() = user_id
  │           └─► DELETE: auth.uid() = user_id
  │
  └─► Table: profiles
        │
        └─► RLS Policies:
              ├─► SELECT: auth.uid() = id
              └─► UPDATE: auth.uid() = id
```

### Validación de Entrada

```typescript
// Zod schemas para validación
const prestacionSchema = z.object({
  fecha: z.date(),
  institucion: z.string().min(1),
  tipo_prestacion: z.string().min(1),
  monto: z.number().positive(),
  estado: z.enum(['pendiente', 'bonificada', 'pagada']),
});
```

## 🚀 Deployment Flow

```
Developer
  │
  ├─► git commit
  │
  ├─► git push origin main
  │
  └─► GitHub Webhook
        │
        ▼
    Vercel (Auto-deploy)
      │
      ├─► Build: npm run build
      │
      ├─► Environment Variables Check
      │     ├─► VITE_SUPABASE_URL ✓
      │     ├─► VITE_SUPABASE_PUBLISHABLE_KEY ✓
      │     └─► VITE_OPENAI_API_KEY (opcional)
      │
      └─► Deploy to CDN
            │
            ▼
        Production URL
```

## 📱 Responsive Design Strategy

### Mobile First Approach

```typescript
// Ejemplo de responsive
<div className="
  text-sm          // Base (mobile)
  sm:text-base     // ≥640px
  md:text-lg       // ≥768px
  lg:text-xl       // ≥1024px
">
```

### Componentes Adaptativos

- **Sidebar**: Se convierte en drawer en mobile
- **Tables**: Scroll horizontal en mobile
- **Charts**: Tamaño reducido en mobile
- **Cards**: Stack vertical en mobile, grid en desktop
- **Forms**: Full width en mobile, max-width en desktop

---

**Última actualización**: Diciembre 2024

