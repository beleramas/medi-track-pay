# Cómo Ver los Logs de Sincronización del SII

## 📍 Dónde Ver los Logs

### 1. **Logs del Servidor (Backend)**
Los logs más importantes están en el **terminal donde corre el servidor API** (puerto 3002).

**Para verlos:**
1. Abre una terminal/PowerShell
2. Navega a la carpeta del proyecto: `cd C:\Users\manue\medi-track-pay`
3. Ejecuta el servidor: `npx tsx server/index.ts`
4. Verás logs como:
   ```
   🚀 SII API Server running on http://localhost:3002
   🚀 Iniciando sincronización con SII...
   🔐 Iniciando sesión...
   📅 Procesando Octubre 2025...
   📦 Procesando COMPRA...
   📤 Procesando VENTA...
   ✅ Extracción RCV completada
   ```

### 2. **Logs del Frontend (Navegador)**
Los logs del frontend están en la **consola del navegador**.

**Para verlos:**
1. Abre tu navegador (Chrome, Edge, Firefox)
2. Presiona `F12` o `Ctrl+Shift+I` para abrir las herramientas de desarrollador
3. Ve a la pestaña **"Console"**
4. Verás logs como:
   ```
   🔄 Iniciando sincronización con SII...
   📡 Llamando a syncSIIData...
   📊 Respuesta completa del servidor: {...}
   💾 Guardando datos en localStorage...
   ✅ Sincronización completada
   ```

## 🔍 Qué Buscar en los Logs

### Si NO ves datos extraídos:

1. **Revisa los logs del servidor** para ver:
   - ¿Se completó el login? (busca "✅ Login exitoso")
   - ¿Se navegó al RCV? (busca "📊 Navegando al Registro de Compras y Ventas")
   - ¿Se procesaron los meses? (busca "📅 Procesando...")
   - ¿Se encontraron tablas? (busca "📋 Tabla de resumen encontrada")

2. **Revisa los logs del navegador** para ver:
   - ¿Se guardaron los datos? (busca "💾 Guardando datos en localStorage")
   - ¿Cuántos registros se extrajeron? (busca "📋 Datos extraídos")

## ⚠️ Problemas Comunes

### "No veo nada en Finanzas"
- Verifica que los datos se hayan guardado en localStorage (consola del navegador)
- Recarga la página después de sincronizar
- Verifica que estés en la sección "Finanzas y Contabilidad"

### "El servidor no responde"
- Verifica que el servidor esté corriendo en el puerto 3002
- Revisa el terminal del servidor para ver errores

### "No se extrajeron datos del RCV"
- El proceso puede tardar varios minutos (12 meses × 2 pestañas)
- Revisa los logs del servidor para ver si hubo errores en algún mes
- Verifica que el login al SII fue exitoso

## 📝 Ejemplo de Logs Exitosos

```
🚀 Iniciando sincronización con SII...
🔐 Iniciando sesión...
✅ Login exitoso!
📋 Extrayendo datos de: Datos personales, Actividades Económicas y Bienes Raíces...
✅ Extracción de datos personales completada:
   - Actividades Económicas: 3 registros
   - Bienes Raíces: 0 registros
📊 Navegando al Registro de Compras y Ventas...
📅 Extrayendo datos de los últimos 12 meses...
📅 Procesando Octubre 2025...
   ✅ Mes seleccionado: Octubre
   ✅ Año seleccionado: 2025
   ✅ Clic en Consultar
   📦 Procesando COMPRA...
   📋 Tabla de resumen encontrada con 2 tipos de documento
   📤 Procesando VENTA...
   📋 Tabla de resumen encontrada con 1 tipos de documento
✅ Extracción RCV completada:
   - Facturas Emitidas: 17 registros
   - Facturas Recibidas: 21 registros
   - Boletas Emitidas: 0 registros
   - Boletas Recibidas: 0 registros
```

