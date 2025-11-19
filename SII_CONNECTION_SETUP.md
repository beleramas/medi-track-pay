# Configuración de Conexión Real con SII

## Descripción

Esta guía explica cómo funciona la conexión real con el Servicio de Impuestos Internos (SII) de Chile mediante web scraping.

## Arquitectura

La conexión se realiza a través de:
1. **Frontend**: Componente `ConexionesTab.tsx` que llama a la API
2. **API Backend**: Funciones serverless en Vercel (`api/sii/connect.ts`)
3. **Web Scraping**: Puppeteer para automatizar el navegador y autenticarse

## Requisitos

### Dependencias

Las siguientes dependencias deben estar instaladas:

```bash
npm install puppeteer-core @sparticuz/chromium @vercel/node
```

### Variables de Entorno

No se requieren variables de entorno adicionales para el funcionamiento básico.

## Funcionamiento

### 1. Flujo de Autenticación

```
Usuario ingresa RUT + Clave Tributaria
    ↓
Frontend llama a /api/sii/connect
    ↓
Serverless Function inicia Puppeteer
    ↓
Navega a https://zeusr.sii.cl//AUT2000/InicioAutenticacion/IngresoRutClave.html
    ↓
Llena formulario con credenciales
    ↓
Hace clic en botón de ingreso
    ↓
Verifica si el login fue exitoso
    ↓
Retorna resultado al frontend
```

### 2. Estructura de Archivos

```
api/
└── sii/
    ├── connect.ts    # Endpoint para autenticación
    └── sync.ts       # Endpoint para sincronizar datos (en desarrollo)

src/
└── lib/
    └── sii-api.ts    # Cliente API para el frontend
```

## Uso

### Desde el Frontend

```typescript
import { connectToSII } from '@/lib/sii-api';

const response = await connectToSII({
  rut: '12345678-9',
  claveTributaria: 'mi-clave'
});

if (response.success) {
  console.log('Conectado:', response.data);
}
```

### Endpoint API

**POST** `/api/sii/connect`

**Body:**
```json
{
  "rut": "12345678-9",
  "claveTributaria": "mi-clave"
}
```

**Response (éxito):**
```json
{
  "success": true,
  "message": "Conexión exitosa con el SII",
  "data": {
    "authenticated": true,
    "sessionId": "session-active",
    "userInfo": {
      "rut": "123456789",
      "nombre": "Juan Pérez"
    }
  }
}
```

**Response (error):**
```json
{
  "success": false,
  "message": "Error en la autenticación",
  "error": "Credenciales inválidas"
}
```

## Configuración en Vercel

### 1. Instalar Dependencias

Las dependencias se instalan automáticamente durante el build.

### 2. Configurar Timeout

El timeout está configurado en `vercel.json`:
- `connect.ts`: 30 segundos
- `sync.ts`: 60 segundos

### 3. Despliegue

Las funciones serverless se despliegan automáticamente cuando haces push a GitHub.

## Desarrollo Local

Para desarrollo local, necesitas:

1. **Instalar Chromium localmente:**
   ```bash
   npm install -g puppeteer
   ```

2. **Configurar variable de entorno:**
   ```env
   PUPPETEER_EXECUTABLE_PATH=/path/to/chromium
   ```

3. **O usar Chrome instalado:**
   - Windows: `C:\Program Files\Google\Chrome\Application\chrome.exe`
   - Mac: `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`
   - Linux: `/usr/bin/google-chrome`

## Limitaciones y Consideraciones

### ⚠️ Importante

1. **Términos de Servicio**: El web scraping puede violar los términos de servicio del SII. Úsalo con precaución y considera usar APIs oficiales si están disponibles.

2. **Cambios en el Sitio**: Si el SII cambia su estructura HTML, el scraping puede fallar y necesitará actualizarse.

3. **Rate Limiting**: El SII puede tener límites de intentos de login. Implementa manejo de errores apropiado.

4. **Seguridad**: Las credenciales se envían al servidor. Asegúrate de usar HTTPS y considerar encriptación adicional.

5. **Sesiones**: Las sesiones del SII pueden expirar. Considera implementar renovación automática.

## Próximos Pasos

- [ ] Implementar extracción de facturas electrónicas
- [ ] Implementar extracción de declaraciones
- [ ] Guardar credenciales en Supabase de forma encriptada
- [ ] Implementar sincronización automática programada
- [ ] Agregar manejo de CAPTCHA si es necesario
- [ ] Implementar renovación automática de sesiones

## Troubleshooting

### Error: "No se pudieron encontrar los campos del formulario"
- El SII puede haber cambiado su estructura HTML
- Verifica los selectores en `api/sii/connect.ts`
- Usa las DevTools del navegador para inspeccionar el formulario

### Error: "Timeout"
- Aumenta el timeout en `vercel.json`
- Verifica la velocidad de conexión

### Error: "Credenciales inválidas"
- Verifica que el RUT y Clave Tributaria sean correctos
- Asegúrate de que el RUT esté en formato correcto (sin puntos ni guiones en el código)

## Referencias

- [URL de Login SII](https://zeusr.sii.cl//AUT2000/InicioAutenticacion/IngresoRutClave.html?https://misiir.sii.cl/cgi_misii/siihome.cgi)
- [Puppeteer Documentation](https://pptr.dev/)
- [Vercel Serverless Functions](https://vercel.com/docs/functions)

