# 🔧 Solución: Error "Invalid Api Key" en Vercel

## Problema
Si ves el error "Invalid Api Key" al intentar iniciar sesión en tu aplicación publicada, significa que las variables de entorno no están configuradas correctamente en Vercel.

## ✅ Solución Paso a Paso

### 1. Obtén tus credenciales de Supabase

1. Ve a https://supabase.com
2. Selecciona tu proyecto
3. Ve a **Settings** → **API**
4. Copia estos valores:
   - **Project URL** → Esta es tu `VITE_SUPABASE_URL`
     - Ejemplo: `https://eewyjpdknmnkaeftyvqr.supabase.co`
   - **anon public** key → Esta es tu `VITE_SUPABASE_PUBLISHABLE_KEY`
     - Es una clave larga que empieza con `eyJ...`

### 2. Configura las variables en Vercel

1. Ve a https://vercel.com
2. Selecciona tu proyecto
3. Ve a **Settings** (pestaña superior)
4. En el menú lateral, haz clic en **Environment Variables**
5. Agrega las siguientes variables:

#### Variable 1:
- **Key**: `VITE_SUPABASE_URL`
- **Value**: Tu Project URL de Supabase (ejemplo: `https://eewyjpdknmnkaeftyvqr.supabase.co`)
- **Environments**: ✅ Production, ✅ Preview, ✅ Development
- Haz clic en **Save**

#### Variable 2:
- **Key**: `VITE_SUPABASE_PUBLISHABLE_KEY`
- **Value**: Tu anon public key de Supabase (la clave larga que empieza con `eyJ...`)
- **Environments**: ✅ Production, ✅ Preview, ✅ Development
- Haz clic en **Save**

### 3. Redespliega tu aplicación

**IMPORTANTE**: Después de agregar las variables, debes redesplegar:

1. Ve a la pestaña **Deployments**
2. Haz clic en los tres puntos (⋯) del último deployment
3. Selecciona **Redeploy**
4. Espera a que termine el deployment (1-3 minutos)

### 4. Verifica que funcionó

1. Una vez completado el deployment, visita tu URL
2. Intenta iniciar sesión
3. Si aún hay error, verifica en la consola del navegador (F12) si hay más detalles

## 🔍 Verificación

Para verificar que las variables están configuradas:

1. En Vercel, ve a **Settings** → **Environment Variables**
2. Deberías ver ambas variables listadas:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`

## ⚠️ Errores Comunes

### Error: "Invalid API Key"
- **Causa**: La clave pública está mal copiada o es incorrecta
- **Solución**: Asegúrate de copiar la clave "anon public", NO la "service_role key"

### Error: Variables no se aplican
- **Causa**: No redesplegaste después de agregar las variables
- **Solución**: Haz un redeploy después de agregar/modificar variables

### Error: Funciona en local pero no en producción
- **Causa**: Las variables solo están en tu `.env` local
- **Solución**: Agrega las variables en Vercel también

## 📝 Notas Importantes

- ✅ Usa la clave **anon public**, nunca la **service_role key** (es secreta)
- ✅ Marca las tres opciones de Environment (Production, Preview, Development)
- ✅ Siempre redespliega después de agregar/modificar variables
- ✅ Las variables con prefijo `VITE_` son accesibles en el frontend

## 🆘 Si el problema persiste

1. Verifica en la consola del navegador (F12 → Console) si hay más errores
2. Revisa los logs de deployment en Vercel
3. Asegúrate de que las URLs en Supabase estén configuradas correctamente:
   - Settings → Authentication → URL Configuration
   - Agrega tu dominio de Vercel en "Redirect URLs"

