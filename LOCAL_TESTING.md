# Guía para Probar Conexión SII en Local

## Requisitos Previos

1. **Chrome o Chromium instalado** en tu sistema
2. **Node.js** 18+ instalado
3. **Credenciales del SII** (RUT y Clave Tributaria)

## Instalación

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

   Esto instalará:
   - Puppeteer (para web scraping)
   - Express (servidor local)
   - TypeScript y herramientas de desarrollo

2. **Verificar que Chrome esté instalado:**
   - Windows: `C:\Program Files\Google\Chrome\Application\chrome.exe`
   - Mac: `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`
   - Linux: `/usr/bin/google-chrome` o `/usr/bin/chromium-browser`

## Configuración

### Opción 1: Chrome Automático (Recomendado)

El código detecta automáticamente Chrome en las ubicaciones comunes. No necesitas configurar nada.

### Opción 2: Chrome Manual

Si Chrome está en otra ubicación, crea un archivo `.env` en la raíz:

```env
PUPPETEER_EXECUTABLE_PATH=C:\ruta\a\tu\chrome.exe
```

### Opciones de Debug

Para ver el navegador mientras hace scraping (útil para debugging):

```env
HEADLESS=false
DEBUG=true
```

## Ejecución

### Opción 1: Ejecutar Todo Junto (Recomendado)

```bash
npm run dev:all
```

Esto iniciará:
- Servidor API en `http://localhost:3002`
- Frontend en `http://localhost:8081`

### Opción 2: Ejecutar por Separado

**Terminal 1 - Servidor API:**
```bash
npm run dev:server
```
El servidor correrá en `http://localhost:3002`

**Terminal 2 - Frontend:**
```bash
npm run dev
```

## Probar la Conexión

1. **Abrir el navegador:**
   - Ve a `http://localhost:8081`
   - Inicia sesión en tu cuenta

2. **Ir a Conexiones:**
   - En el sidebar, haz clic en "Conexiones"
   - Haz clic en "Conectar" en la tarjeta del SII

3. **Ingresar credenciales:**
   - **RUT**: Tu RUT sin puntos ni guiones (ej: `123456789`)
   - **Clave Tributaria**: Tu clave del SII

4. **Hacer clic en "Conectar"**

5. **Observar el proceso:**
   - Si `HEADLESS=false`, verás una ventana de Chrome abrirse
   - El navegador navegará al SII y llenará el formulario
   - Verás el resultado en la aplicación

## Debugging

### Ver Logs del Servidor

Los logs aparecerán en la terminal donde ejecutaste `npm run dev:server`:

```
🚀 Iniciando Puppeteer...
🌐 Navegando a: https://zeusr.sii.cl/...
⏳ Esperando formulario...
✅ Campos encontrados, llenando formulario...
📝 Formulario llenado, buscando botón de envío...
🔄 Esperando respuesta del servidor...
✅ Login exitoso!
```

### Screenshots de Debug

Si `DEBUG=true`, se guardarán screenshots:
- `debug-login-page.png` - Página de login
- `debug-error-page.png` - Página de error (si falla)

### Problemas Comunes

#### Error: "No se pudieron encontrar los campos del formulario"

1. Verifica el screenshot `debug-login-page.png`
2. El SII puede haber cambiado su estructura HTML
3. Revisa los selectores en `server/sii/connect.ts`

#### Error: "Chrome not found"

1. Verifica que Chrome esté instalado
2. Configura `PUPPETEER_EXECUTABLE_PATH` en `.env`
3. O instala Chrome desde: https://www.google.com/chrome/

#### Error: "Timeout"

1. Aumenta el timeout en `server/sii/connect.ts`
2. Verifica tu conexión a internet
3. El SII puede estar lento

#### Error: "Credenciales inválidas"

1. Verifica que el RUT esté correcto (sin puntos ni guiones)
2. Verifica que la Clave Tributaria sea correcta
3. Intenta iniciar sesión manualmente en el SII para verificar

## Estructura de Archivos

```
server/
├── index.ts          # Servidor Express principal
└── sii/
    ├── connect.ts    # Lógica de conexión con SII
    └── sync.ts       # Lógica de sincronización (en desarrollo)

api/
└── sii/
    ├── connect.ts    # Versión para Vercel (serverless)
    └── sync.ts       # Versión para Vercel (serverless)
```

## Próximos Pasos

Una vez que la conexión funcione en local:

1. ✅ Verificar que el login funciona
2. 🔄 Implementar extracción de datos (facturas, declaraciones)
3. 🔄 Guardar credenciales en Supabase de forma segura
4. 🚀 Desplegar a Vercel

## Notas de Seguridad

⚠️ **Importante:**
- Las credenciales se envían al servidor local
- En producción, asegúrate de usar HTTPS
- Considera encriptar las credenciales antes de guardarlas
- No subas archivos `.env` con credenciales a Git

## Soporte

Si tienes problemas:
1. Revisa los logs del servidor
2. Verifica los screenshots de debug
3. Prueba iniciar sesión manualmente en el SII
4. Verifica que Chrome esté correctamente instalado

