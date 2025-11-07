# Guía de Deployment - BEPAMED

Esta guía te ayudará a publicar tu aplicación en una URL real.

## 📋 Requisitos Previos

1. **Variables de Entorno**: Necesitas tener configuradas:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`

2. **Dominio**: Ya tienes un dominio comprado

---

## 🚀 Opción 1: Vercel (Recomendado - Más Fácil)

### Pasos:

1. **Instalar Vercel CLI** (opcional, también puedes usar la web):
   ```bash
   npm install -g vercel
   ```

2. **Crear archivo de configuración** (ya incluido abajo)

3. **Desplegar**:
   ```bash
   # Opción A: Desde la terminal
   vercel
   
   # Opción B: Desde la web
   # Ve a https://vercel.com y conecta tu repositorio de GitHub
   ```

4. **Configurar Variables de Entorno en Vercel**:
   - Ve a tu proyecto en Vercel
   - Settings → Environment Variables
   - Agrega:
     - `VITE_SUPABASE_URL` = tu URL de Supabase
     - `VITE_SUPABASE_PUBLISHABLE_KEY` = tu clave pública de Supabase

5. **Conectar tu Dominio**:
   - Ve a Settings → Domains
   - Agrega tu dominio
   - Configura los DNS según las instrucciones de Vercel

---

## 🌐 Opción 2: Netlify

### Pasos:

1. **Crear archivo de configuración** (ya incluido abajo)

2. **Desplegar**:
   ```bash
   # Instalar Netlify CLI
   npm install -g netlify-cli
   
   # Login
   netlify login
   
   # Desplegar
   npm run build
   netlify deploy --prod --dir=dist
   ```

3. **Configurar Variables de Entorno**:
   - Ve a Site settings → Environment variables
   - Agrega las variables de Supabase

4. **Conectar Dominio**:
   - Ve a Domain settings
   - Agrega tu dominio personalizado

---

## ☁️ Opción 3: Cloudflare Pages

### Pasos:

1. **Conectar repositorio** en Cloudflare Pages
2. **Configurar build**:
   - Build command: `npm run build`
   - Build output directory: `dist`
3. **Agregar variables de entorno** en Settings
4. **Conectar dominio** en Custom domains

---

## 🖥️ Opción 4: Servidor VPS (Más Control)

### Pasos:

1. **Construir la aplicación**:
   ```bash
   npm run build
   ```

2. **Subir archivos** a tu servidor:
   - La carpeta `dist` contiene todos los archivos estáticos
   - Sube el contenido de `dist` a tu servidor web (nginx, Apache, etc.)

3. **Configurar servidor web** (ejemplo con nginx):
   ```nginx
   server {
       listen 80;
       server_name tudominio.com;
       root /ruta/a/tu/dist;
       index index.html;

       location / {
           try_files $uri $uri/ /index.html;
       }
   }
   ```

4. **Configurar SSL** con Let's Encrypt:
   ```bash
   sudo certbot --nginx -d tudominio.com
   ```

---

## ⚙️ Configuración de Supabase para Producción

1. **Agregar URL de producción en Supabase**:
   - Ve a tu proyecto en Supabase
   - Settings → Authentication → URL Configuration
   - Agrega tu dominio en "Site URL"
   - Agrega tu dominio en "Redirect URLs"

2. **Verificar CORS** (si es necesario):
   - Settings → API
   - Verifica que tu dominio esté permitido

---

## 📝 Archivos de Configuración Necesarios

### vercel.json (para Vercel)
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "framework": "vite",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

### netlify.toml (para Netlify)
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### _redirects (alternativa para Netlify)
```
/*    /index.html   200
```

---

## 🔒 Seguridad

1. **Nunca subas** archivos `.env` con credenciales
2. **Usa variables de entorno** en la plataforma de hosting
3. **Habilita HTTPS** (la mayoría de plataformas lo hacen automáticamente)
4. **Configura CORS** correctamente en Supabase

---

## ✅ Checklist Pre-Deployment

- [ ] Variables de entorno configuradas
- [ ] Build funciona localmente (`npm run build`)
- [ ] Preview funciona (`npm run preview`)
- [ ] Supabase configurado con URLs de producción
- [ ] Dominio apuntando correctamente
- [ ] SSL/HTTPS habilitado
- [ ] Pruebas en producción realizadas

---

## 🆘 Troubleshooting

### Error: Variables de entorno no encontradas
- Verifica que las variables estén configuradas en la plataforma de hosting
- Reinicia el deployment después de agregar variables

### Error: 404 en rutas
- Asegúrate de tener configurado el redirect a `index.html` (SPA routing)

### Error: CORS en Supabase
- Agrega tu dominio en Supabase → Settings → API → CORS

### Build falla
- Verifica que todas las dependencias estén en `package.json`
- Ejecuta `npm install` antes del build

---

## 📞 Soporte

Si tienes problemas, revisa los logs de deployment en tu plataforma de hosting.

