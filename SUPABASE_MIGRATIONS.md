# Cómo Aplicar Migraciones en Supabase (Producción)

## Problema
El error "Could not find the table 'public.prestaciones' in the schema cache" indica que las tablas no existen en tu base de datos de producción.

## Solución: Aplicar Migraciones Manualmente

### Opción 1: Usando el SQL Editor de Supabase (Recomendado)

1. **Ve a tu proyecto en Supabase:**
   - Abre https://supabase.com/dashboard
   - Selecciona tu proyecto

2. **Abre el SQL Editor:**
   - En el menú lateral, haz clic en "SQL Editor"
   - Haz clic en "New query"

3. **Copia y pega la migración completa:**
   - Abre el archivo: `supabase/migrations/20251103172111_5b81e403-07ed-4b9c-9bdd-81517989268d.sql`
   - Copia TODO el contenido del archivo
   - Pégalo en el SQL Editor de Supabase

4. **Ejecuta la migración:**
   - Haz clic en "Run" o presiona `Ctrl + Enter`
   - Espera a que termine (debería decir "Success")

5. **Verifica que las tablas se crearon:**
   - Ve a "Table Editor" en el menú lateral
   - Deberías ver las tablas `profiles` y `prestaciones`

### Opción 2: Usando Supabase CLI (Avanzado)

Si tienes Supabase CLI instalado:

```bash
# Conectar a tu proyecto remoto
supabase link --project-ref tu-project-ref

# Aplicar migraciones
supabase db push
```

## Contenido de la Migración

La migración crea:

1. **Tabla `profiles`:**
   - Almacena información de los usuarios
   - Se crea automáticamente cuando un usuario se registra

2. **Tabla `prestaciones`:**
   - Almacena las prestaciones médicas
   - Tiene relación con `profiles` mediante `user_id`

3. **Row Level Security (RLS):**
   - Políticas de seguridad para que cada usuario solo vea sus propios datos

4. **Funciones y Triggers:**
   - `handle_updated_at()`: Actualiza automáticamente el campo `updated_at`
   - `handle_new_user()`: Crea un perfil automáticamente al registrarse

## Verificación

Después de aplicar la migración:

1. Ve a "Table Editor" en Supabase
2. Deberías ver:
   - ✅ `profiles` (tabla)
   - ✅ `prestaciones` (tabla)

3. Prueba en tu aplicación pública:
   - Recarga la página
   - El error debería desaparecer
   - Puedes generar datos de prueba desde el dashboard

## Nota Importante

⚠️ **Asegúrate de aplicar estas migraciones en la misma instancia de Supabase que estás usando en producción.**

Si tienes diferentes instancias para desarrollo y producción, necesitas aplicar las migraciones en ambas.

