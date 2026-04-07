import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bot, Send, X, Sparkles, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { format as formatDate } from "date-fns";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface AIChatProps {
  prestaciones?: any[];
  activeSection?: string;
}

const APP_CONTEXT = `
Eres un asistente de IA para BEPAMED, una plataforma SaaS para profesionales de la salud que gestionan sus honorarios médicos y pagos.

Funcionalidades principales del app:
1. PRESTACIONES: Los médicos pueden registrar sus servicios médicos (consultas, cirugías, etc.) con fecha, institución, tipo, monto y estado (pendiente, bonificada, pagada). Pueden agregar manualmente o importar desde CSV.

2. ESTADÍSTICAS: Dashboard con gráficos de facturación mensual, distribución por clínica, estadísticas de prestaciones, y análisis de ingresos.

3. REPORTES: Generación de reportes contables y estadísticos exportables.

4. CONEXIONES: Integración con SII, bancos e Isapres para sincronización automática.

5. CLÍNICAS: Gestión de clínicas conectadas y configuración de formatos de trabajo.

6. CALENDARIO: Agenda médica para gestionar citas y procedimientos.

7. FINANZAS Y CONTABILIDAD: Módulo completo con:
   - Gráficos de flujo de caja mensual
   - Comparación de ingresos vs egresos
   - Análisis de impuestos
   - Registro de gastos, impuestos e inversiones
   - Cálculo automático de margen bruto

8. BEPAMED BANK: Servicios financieros exclusivos (gestión patrimonial, fondos de inversión, club deals).

9. PERFIL: Gestión de datos personales, clínicas asociadas y datos bancarios.

10. NOTIFICACIONES: Alertas sobre cambios de estado en prestaciones y fechas de pago próximas.

El app está diseñado para médicos chilenos que trabajan en múltiples clínicas y necesitan tener trazabilidad completa de sus honorarios.

Responde de manera amigable y profesional, ayudando a los usuarios a entender cómo usar cada funcionalidad. Si preguntan sobre algo específico, proporciona instrucciones claras y concisas.
`;

export const AIChat = ({ prestaciones = [], activeSection = "" }: AIChatProps) => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: "¡Hola! Soy tu asistente de BEPAMED. ¿En qué puedo ayudarte hoy? Puedo explicarte cómo usar las funcionalidades del app, ayudarte a navegar, o responder preguntas sobre tus prestaciones y finanzas.",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (open && scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages, open]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      // Construir contexto adicional basado en la sección activa y datos
      let contextInfo = "";
      if (activeSection) {
        contextInfo += `\nEl usuario está actualmente en la sección: ${activeSection}.`;
      }
      if (prestaciones && prestaciones.length > 0) {
        const totalPrestaciones = prestaciones.length;
        const prestacionesPagadas = prestaciones.filter((p) => p.estado === "pagada").length;
        const totalFacturado = prestaciones.reduce((sum, p) => sum + Number(p.monto || 0), 0);
        contextInfo += `\nEl usuario tiene ${totalPrestaciones} prestaciones registradas, ${prestacionesPagadas} pagadas, con un total facturado de $${totalFacturado.toLocaleString("es-CL")}.`;
      }

      // Llamar a la API de OpenAI (o usar una función mock si no hay API key)
      const response = await getAIResponse(userMessage.content, contextInfo);

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Error calling AI:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Lo siento, hubo un error al procesar tu consulta. Por favor, intenta de nuevo o contacta al soporte.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const getAIResponse = async (userQuery: string, contextInfo: string): Promise<string> => {
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY;

    if (!apiKey) {
      // Modo mock para desarrollo sin API key
      return getMockResponse(userQuery, contextInfo);
    }

    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [
            {
              role: "system",
              content: APP_CONTEXT + contextInfo,
            },
            ...messages
              .filter((m) => m.role !== "system")
              .slice(-10)
              .map((m) => ({
                role: m.role,
                content: m.content,
              })),
            {
              role: "user",
              content: userQuery,
            },
          ],
          max_tokens: 500,
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        throw new Error("Error en la API de OpenAI");
      }

      const data = await response.json();
      return data.choices[0]?.message?.content || "No pude generar una respuesta.";
    } catch (error) {
      console.error("Error calling OpenAI:", error);
      return getMockResponse(userQuery, contextInfo);
    }
  };

  const getMockResponse = (query: string, contextInfo: string): string => {
    const lowerQuery = query.toLowerCase();

    // Análisis de datos del usuario para respuestas inteligentes
    const totalPrestaciones = prestaciones.length;
    const pendientes = prestaciones.filter(p => p.estado === "pendiente");
    const pagadas = prestaciones.filter(p => p.estado === "pagada");
    const totalFacturado = prestaciones.reduce((s, p) => s + Number(p.monto || 0), 0);
    const totalPendiente = pendientes.reduce((s, p) => s + Number(p.monto || 0), 0);
    const instituciones = [...new Set(prestaciones.map(p => p.institucion))];

    // Resumen / estado de cuenta
    if (lowerQuery.includes("resumen") || lowerQuery.includes("estado") || lowerQuery.includes("como voy") || lowerQuery.includes("cómo voy")) {
      if (totalPrestaciones === 0) {
        return "Aún no tienes prestaciones registradas. Te recomiendo empezar agregando tus servicios médicos en la sección 'Prestaciones'. Puedes hacerlo manualmente o importar desde un CSV.";
      }
      return `Aquí va tu resumen:\n\n📊 **${totalPrestaciones} prestaciones** registradas\n💰 **Total facturado:** $${totalFacturado.toLocaleString("es-CL")}\n⏳ **Pendiente de cobro:** $${totalPendiente.toLocaleString("es-CL")} (${pendientes.length} prestaciones)\n✅ **Pagadas:** ${pagadas.length} prestaciones\n🏥 **Clínicas:** ${instituciones.join(", ") || "Ninguna"}\n\n${pendientes.length > 5 ? "⚠️ Tienes varias prestaciones pendientes. Te sugiero revisar la sección 'Boletas y Facturas' para emitir los documentos correspondientes." : ""}`;
    }

    // Boletas / facturas
    if (lowerQuery.includes("boleta") || lowerQuery.includes("factura") || lowerQuery.includes("emitir") || lowerQuery.includes("cobrar")) {
      if (pendientes.length > 0) {
        const porClinica: Record<string, number> = {};
        pendientes.forEach(p => { porClinica[p.institucion] = (porClinica[p.institucion] || 0) + Number(p.monto || 0); });
        const desglose = Object.entries(porClinica).map(([inst, monto]) => `  • ${inst}: $${monto.toLocaleString("es-CL")}`).join("\n");
        return `Tienes **${pendientes.length} prestaciones pendientes** por $${totalPendiente.toLocaleString("es-CL")}:\n\n${desglose}\n\nVe a **'Boletas y Facturas'** en el menú para agruparlas por clínica y generar los documentos. Ahí puedes seleccionar las prestaciones y crear boletas de honorarios o facturas.`;
      }
      return "No tienes prestaciones pendientes de facturar. ¡Todo al día! 🎉";
    }

    // Prestaciones
    if (lowerQuery.includes("prestacion") || lowerQuery.includes("servicio") || lowerQuery.includes("agregar")) {
      return `Para agregar una prestación:\n1. Ve a **'Prestaciones'** en el menú\n2. Click en **'Agregar Prestación'**\n3. Completa: fecha, clínica, tipo de servicio, monto y estado\n\nTambién puedes **importar desde CSV** si tienes muchos registros. ${totalPrestaciones > 0 ? `\n\nActualmente tienes ${totalPrestaciones} prestaciones registradas en ${instituciones.length} clínica(s).` : ""}`;
    }

    // Finanzas
    if (lowerQuery.includes("finanza") || lowerQuery.includes("contabilidad") || lowerQuery.includes("gasto") || lowerQuery.includes("egreso") || lowerQuery.includes("impuesto")) {
      return `En **'Finanzas y Contabilidad'** encontrarás:\n\n📈 Gráficos de flujo de caja mensual\n📊 Comparación ingresos vs egresos\n💸 Gestión de gastos e impuestos\n📋 Cálculo de margen bruto\n\n${totalFacturado > 0 ? `Con tu facturación actual de $${totalFacturado.toLocaleString("es-CL")}, te recomiendo revisar tus egresos para tener una foto completa de tu situación financiera.` : "Empieza registrando prestaciones para ver tus métricas financieras."}`;
    }

    // Clínicas
    if (lowerQuery.includes("clinica") || lowerQuery.includes("institucion") || lowerQuery.includes("donde trabajo")) {
      if (instituciones.length > 0) {
        return `Según tus prestaciones, trabajas en:\n${instituciones.map(i => `  • ${i}`).join("\n")}\n\nPuedes gestionar tus clínicas en la sección **'Clínicas'**, donde configuras formato de trabajo (honorarios, contrato, porcentaje) y datos de contacto de cada una.`;
      }
      return "Ve a la sección **'Clínicas'** para agregar los centros donde trabajas. Así podrás configurar formatos de cobro y tener mejor trazabilidad.";
    }

    // Reportes / contador
    if (lowerQuery.includes("reporte") || lowerQuery.includes("contador") || lowerQuery.includes("declaracion") || lowerQuery.includes("sii")) {
      return `En **'Reportes'** puedes generar:\n\n📄 Balance mensual y estado de resultados\n📋 Libro de ingresos\n🏛 Reporte fiscal SII\n📊 Análisis de prestaciones y clínicas\n\nPuedes exportar en PDF, Excel o CSV para enviar a tu contador. ${totalPrestaciones > 0 ? "Ya tienes datos suficientes para generar un reporte." : ""}`;
    }

    // Calendario
    if (lowerQuery.includes("calendario") || lowerQuery.includes("agenda") || lowerQuery.includes("cita")) {
      return "En **'Calendario'** puedes gestionar tu agenda médica:\n\n📅 Agregar consultas, cirugías y visitas\n👤 Registrar nombre del paciente\n📍 Indicar ubicación y horario\n📝 Agregar notas por evento\n\nEs ideal para planificar tu semana entre múltiples clínicas.";
    }

    // Saludo
    if (lowerQuery.includes("hola") || lowerQuery.includes("ayuda") || lowerQuery.includes("qué puedes")) {
      return `¡Hola! Soy tu copiloto BEPAMED. Puedo ayudarte con:\n\n📊 **"¿Cómo voy?"** - Tu resumen financiero actual\n🧾 **"¿Qué boletas tengo pendientes?"** - Estado de facturación\n💰 **"¿Cuánto he facturado?"** - Totales y desglose\n🏥 **"¿Dónde trabajo?"** - Tus clínicas\n📋 **"Generar reporte"** - Para tu contador\n\nPregúntame lo que necesites.`;
    }

    // Cuánto / montos
    if (lowerQuery.includes("cuanto") || lowerQuery.includes("cuánto") || lowerQuery.includes("total") || lowerQuery.includes("facturado")) {
      if (totalPrestaciones === 0) return "Aún no tienes prestaciones registradas. Agrega tus primeros servicios para ver tus totales.";
      return `Aquí tienes tus números:\n\n💰 **Total facturado:** $${totalFacturado.toLocaleString("es-CL")}\n⏳ **Pendiente:** $${totalPendiente.toLocaleString("es-CL")}\n✅ **Cobrado:** $${(totalFacturado - totalPendiente).toLocaleString("es-CL")}\n📊 **Promedio por prestación:** $${Math.round(totalFacturado / totalPrestaciones).toLocaleString("es-CL")}`;
    }

    // Respuesta genérica contextual
    return `Entiendo tu consulta. Como tu copiloto financiero, puedo ayudarte con:\n\n• **"¿Cómo voy?"** - Resumen de tu situación\n• **"Boletas pendientes"** - Qué falta por facturar\n• **"Agregar prestación"** - Cómo registrar servicios\n• **"Reporte para contador"** - Generar documentos\n• **"Mis finanzas"** - Estado de cuenta\n\n${totalPrestaciones > 0 ? `Actualmente tienes ${totalPrestaciones} prestaciones por $${totalFacturado.toLocaleString("es-CL")}.` : "Empieza registrando tus prestaciones para que pueda darte información personalizada."}\n\n¿En qué te puedo ayudar?`;
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="default"
          size="icon"
          className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg z-50 bg-gradient-hero hover:scale-110 transition-transform"
        >
          <Bot className="h-6 w-6" />
          <span className="sr-only">Abrir chat de IA</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:w-[400px] md:w-[500px] p-0 flex flex-col">
        <SheetHeader className="px-6 pt-6 pb-4 border-b">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-hero p-2 rounded-lg">
              <Sparkles className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <SheetTitle>Asistente de IA</SheetTitle>
              <SheetDescription className="text-xs">
                Pregúntame sobre BEPAMED y tus datos
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <ScrollArea className="flex-1 px-4 py-4" ref={scrollAreaRef}>
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex gap-3",
                  message.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                {message.role === "assistant" && (
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-hero flex items-center justify-center">
                    <Bot className="h-4 w-4 text-primary-foreground" />
                  </div>
                )}
                <div
                  className={cn(
                    "rounded-lg px-4 py-2 max-w-[80%]",
                    message.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted"
                  )}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  <p className="text-xs opacity-70 mt-1">
                    {formatDate(message.timestamp, "HH:mm")}
                  </p>
                </div>
                {message.role === "user" && (
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                    <span className="text-xs font-semibold">
                      {user?.email?.charAt(0).toUpperCase() || "U"}
                    </span>
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex gap-3 justify-start">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-hero flex items-center justify-center">
                  <Bot className="h-4 w-4 text-primary-foreground" />
                </div>
                <div className="bg-muted rounded-lg px-4 py-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="border-t p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex gap-2"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe tu pregunta..."
              disabled={loading}
              className="flex-1"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
            />
            <Button type="submit" disabled={loading || !input.trim()} size="icon">
              <Send className="h-4 w-4" />
            </Button>
          </form>
          <p className="text-xs text-muted-foreground mt-2 text-center">
            El asistente puede ayudarte con cualquier funcionalidad de BEPAMED
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
};

