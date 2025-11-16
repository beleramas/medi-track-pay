# BEPAMED - SaaS de Gestión Médica con IA

**BEPAMED** es una plataforma SaaS potenciada por inteligencia artificial diseñada para profesionales de la salud en Chile. Permite gestionar honorarios médicos, finanzas y contabilidad de manera centralizada y automatizada.

## 🚀 Inicio Rápido

```bash
# Clonar el repositorio
git clone <YOUR_GIT_URL>
cd medi-track-pay

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env.local
# Editar .env.local con tus credenciales de Supabase

# Iniciar servidor de desarrollo
npm run dev
```

El servidor estará disponible en `http://localhost:8081`

## 📚 Documentación

- **[DOCUMENTATION.md](./DOCUMENTATION.md)** - Documentación técnica completa
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Arquitectura y mapa de estructura
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Guía de deployment
- **[AI_CHAT_SETUP.md](./AI_CHAT_SETUP.md)** - Configuración del chat de IA

## 🛠 Stack Tecnológico

- **Frontend**: React 18 + TypeScript + Vite
- **UI**: Tailwind CSS + shadcn/ui
- **Backend**: Supabase (PostgreSQL + Auth + RLS)
- **Charts**: Recharts
- **Routing**: React Router DOM
- **State Management**: TanStack Query + React Context
- **AI**: OpenAI API (opcional)

## ✨ Características Principales

- ✅ **Asistente de IA**: Chat integrado para consultas sobre gestión y finanzas
- ✅ **Gestión de Prestaciones**: Registro y seguimiento de servicios médicos
- ✅ **Dashboard Inteligente**: Visualizaciones en tiempo real
- ✅ **Finanzas y Contabilidad**: Flujo de caja, ingresos/egresos, impuestos
- ✅ **Calendario Médico**: Agenda y gestión de citas
- ✅ **Reportes**: Generación y exportación de reportes contables
- ✅ **Responsive Design**: Optimizado para desktop, tablet y móvil

## 📦 Estructura del Proyecto

```
src/
├── components/     # Componentes React
├── pages/         # Páginas principales
├── hooks/         # Custom hooks
├── integrations/   # Integraciones (Supabase)
└── lib/           # Utilidades
```

Ver [ARCHITECTURE.md](./ARCHITECTURE.md) para más detalles.

## 🔧 Scripts Disponibles

```bash
npm run dev        # Servidor de desarrollo
npm run build      # Build de producción
npm run preview    # Preview del build
npm run lint       # Ejecutar linter
```

## 🚀 Deployment

El proyecto está configurado para deployment automático en Vercel. Ver [DEPLOYMENT.md](./DEPLOYMENT.md) para instrucciones detalladas.

## 📝 Licencia

Proyecto privado - Todos los derechos reservados

---

**Versión**: 1.0.0  
**Última actualización**: Diciembre 2024
