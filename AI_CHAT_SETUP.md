# Configuración del Chat de IA

## Descripción

BEPAMED incluye un asistente de IA integrado que puede ayudarte a:
- Entender cómo usar todas las funcionalidades del app
- Navegar por el dashboard
- Responder preguntas sobre tus prestaciones y finanzas
- Obtener ayuda contextual basada en la sección donde estás

## Características

- **Botón flotante**: Aparece en la esquina inferior derecha del dashboard
- **Chat interactivo**: Interfaz de chat moderna y fácil de usar
- **Contexto inteligente**: El asistente conoce en qué sección estás y tus datos
- **Respuestas rápidas**: Responde instantáneamente a tus preguntas

## Configuración

### Opción 1: Con API de OpenAI (Recomendado)

1. **Obtén una API Key de OpenAI:**
   - Ve a https://platform.openai.com/api-keys
   - Crea una cuenta o inicia sesión
   - Genera una nueva API key

2. **Configura la variable de entorno:**
   - En Vercel: Ve a Settings → Environment Variables
   - Agrega: `VITE_OPENAI_API_KEY` = tu API key
   - En local: Crea un archivo `.env.local` con:
     ```
     VITE_OPENAI_API_KEY=tu-api-key-aqui
     ```

3. **Redeploy:**
   - Si estás en Vercel, el deploy se hará automáticamente
   - En local, reinicia el servidor de desarrollo

### Opción 2: Modo Mock (Sin API Key)

Si no configuras la API key, el chat funcionará en modo mock con respuestas predefinidas inteligentes basadas en palabras clave. Esto es útil para desarrollo y pruebas.

## Uso

1. **Abrir el chat:**
   - Haz clic en el botón flotante con el ícono de robot en la esquina inferior derecha

2. **Hacer preguntas:**
   - Escribe tu pregunta en el campo de texto
   - Presiona Enter o haz clic en el botón de enviar

3. **Ejemplos de preguntas:**
   - "¿Cómo agrego una prestación?"
   - "Explícame cómo funciona el módulo de finanzas"
   - "¿Dónde veo mis estadísticas?"
   - "¿Cómo importo prestaciones desde CSV?"
   - "¿Qué es el flujo de caja?"

## Funcionalidades que el asistente conoce

El asistente tiene conocimiento completo sobre:
- ✅ Prestaciones médicas
- ✅ Estadísticas y gráficos
- ✅ Finanzas y contabilidad
- ✅ Reportes
- ✅ Conexiones (SII, bancos, Isapres)
- ✅ Gestión de clínicas
- ✅ Calendario
- ✅ BEPAMED Bank
- ✅ Perfil y configuración
- ✅ Notificaciones y alertas

## Costos

- **OpenAI API**: Usa el modelo GPT-3.5-turbo que es económico (~$0.002 por 1K tokens)
- **Modo Mock**: Gratis, pero con respuestas limitadas

## Notas de Seguridad

- La API key nunca se expone al cliente (se usa solo en el servidor si implementas un proxy)
- Los mensajes se envían a OpenAI, asegúrate de cumplir con sus políticas de privacidad
- Considera implementar un proxy/endpoint propio para mayor seguridad en producción

## Troubleshooting

**El chat no responde:**
- Verifica que la API key esté configurada correctamente
- Revisa la consola del navegador para errores
- Asegúrate de tener créditos en tu cuenta de OpenAI

**Respuestas genéricas:**
- El modo mock tiene respuestas limitadas
- Configura la API key para respuestas más inteligentes

