# BEPAMED - Copiloto para Profesionales de la Salud

Plataforma SaaS con inteligencia artificial que permite a médicos y especialistas de la salud administrar sus agendas, procedimientos realizados y gestión financiera en un solo lugar, reemplazando el trabajo intenso que deben tener mes a mes con sus contadores.

## Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| Frontend | React 18 + TypeScript + Vite |
| UI | shadcn/ui + Radix UI + Tailwind CSS |
| Backend | Express.js (SII) + Vercel Serverless |
| Base de datos | Supabase (PostgreSQL + Auth + RLS) |
| AI | Claude API (Anthropic) + Tool Use |
| Deploy | Vercel |

## Desarrollo Local

```bash
# Instalar dependencias
npm install

# Correr frontend
npm run dev

# Correr backend SII (opcional)
npm run dev:server

# Correr ambos
npm run dev:all
```

## Variables de Entorno

```
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=eyJ...
VITE_SUPABASE_PROJECT_ID=xxx
```

## Estructura del Proyecto

```
src/
├── components/       # Componentes React
│   ├── ui/           # shadcn/ui base components
│   ├── AIChat.tsx    # Panel copiloto (chat)
│   ├── DashboardHome.tsx  # Feed de acciones
│   ├── BoletasTab.tsx     # Gestión boletas/facturas
│   ├── OnboardingWizard.tsx # Wizard primer uso
│   └── ...
├── hooks/            # useAuth, useToast, useMobile
├── integrations/     # Supabase client + types
├── lib/              # Utilidades
├── pages/            # Auth, Dashboard, Index, Profile
└── assets/           # Imágenes
server/               # Backend Express (SII)
api/                  # Vercel Serverless Functions
public/               # Archivos estáticos
supabase/             # Migraciones SQL
```

## Arquitectura Agéntica

Ver documentación completa: [/arquitectura.html](./public/arquitectura.html)

## Licencia

Propiedad de Belera Capital. Todos los derechos reservados.
