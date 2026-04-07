import { useState, useRef, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Sparkles, Loader2 } from "lucide-react";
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

const QUICK_ACTIONS = [
  "¿Cómo voy?",
  "Boletas pendientes",
  "Resumen del mes",
  "Generar reporte",
];

export const AIChat = ({ prestaciones = [], activeSection = "" }: AIChatProps) => {
  const { user } = useAuth();

  const buildInitialMessage = useMemo(() => {
    const pendientes = prestaciones.filter((p) => p.estado === "pendiente");
    const totalPendiente = pendientes.reduce((s, p) => s + Number(p.monto || 0), 0);

    if (pendientes.length > 0) {
      return `Hola, soy tu Copiloto BEPAMED. Tienes ${pendientes.length} prestaciones pendientes por $${totalPendiente.toLocaleString("es-CL")}. ¿Quieres que prepare las boletas?`;
    }
    if (prestaciones.length > 0) {
      return `Hola, soy tu Copiloto BEPAMED. Tienes ${prestaciones.length} prestaciones registradas y todo está al día. ¿En qué te puedo ayudar hoy?`;
    }
    return "Hola, soy tu Copiloto BEPAMED. Aún no tienes prestaciones registradas. ¿Te ayudo a agregar tu primera prestación o importar desde CSV?";
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: buildInitialMessage,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  const getMockResponse = (query: string): string => {
    const lowerQuery = query.toLowerCase();

    const totalPrestaciones = prestaciones.length;
    const pendientes = prestaciones.filter((p) => p.estado === "pendiente");
    const pagadas = prestaciones.filter((p) => p.estado === "pagada");
    const totalFacturado = prestaciones.reduce((s, p) => s + Number(p.monto || 0), 0);
    const totalPendiente = pendientes.reduce((s, p) => s + Number(p.monto || 0), 0);
    const instituciones = [...new Set(prestaciones.map((p) => p.institucion))];

    if (
      lowerQuery.includes("resumen") ||
      lowerQuery.includes("estado") ||
      lowerQuery.includes("como voy") ||
      lowerQuery.includes("cómo voy")
    ) {
      if (totalPrestaciones === 0) {
        return "Aún no tienes prestaciones registradas. Te recomiendo empezar agregando tus servicios médicos en la sección 'Prestaciones'. Puedes hacerlo manualmente o importar desde un CSV.";
      }
      return `Aquí va tu resumen:\n\n📊 **${totalPrestaciones} prestaciones** registradas\n💰 **Total facturado:** $${totalFacturado.toLocaleString("es-CL")}\n⏳ **Pendiente de cobro:** $${totalPendiente.toLocaleString("es-CL")} (${pendientes.length} prestaciones)\n✅ **Pagadas:** ${pagadas.length} prestaciones\n🏥 **Clínicas:** ${instituciones.join(", ") || "Ninguna"}\n\n${pendientes.length > 5 ? "⚠️ Tienes varias prestaciones pendientes. Te sugiero revisar la sección 'Boletas y Facturas' para emitir los documentos correspondientes." : ""}`;
    }

    if (
      lowerQuery.includes("boleta") ||
      lowerQuery.includes("factura") ||
      lowerQuery.includes("emitir") ||
      lowerQuery.includes("cobrar") ||
      lowerQuery.includes("pendiente")
    ) {
      if (pendientes.length > 0) {
        const porClinica: Record<string, number> = {};
        pendientes.forEach((p) => {
          porClinica[p.institucion] = (porClinica[p.institucion] || 0) + Number(p.monto || 0);
        });
        const desglose = Object.entries(porClinica)
          .map(([inst, monto]) => `  • ${inst}: $${monto.toLocaleString("es-CL")}`)
          .join("\n");
        return `Tienes **${pendientes.length} prestaciones pendientes** por $${totalPendiente.toLocaleString("es-CL")}:\n\n${desglose}\n\nVe a **'Boletas y Facturas'** en el menú para agruparlas por clínica y generar los documentos. Ahí puedes seleccionar las prestaciones y crear boletas de honorarios o facturas.`;
      }
      return "No tienes prestaciones pendientes de facturar. ¡Todo al día! 🎉";
    }

    if (
      lowerQuery.includes("prestacion") ||
      lowerQuery.includes("servicio") ||
      lowerQuery.includes("agregar")
    ) {
      return `Para agregar una prestación:\n1. Ve a **'Prestaciones'** en el menú\n2. Click en **'Agregar Prestación'**\n3. Completa: fecha, clínica, tipo de servicio, monto y estado\n\nTambién puedes **importar desde CSV** si tienes muchos registros. ${totalPrestaciones > 0 ? `\n\nActualmente tienes ${totalPrestaciones} prestaciones registradas en ${instituciones.length} clínica(s).` : ""}`;
    }

    if (
      lowerQuery.includes("finanza") ||
      lowerQuery.includes("contabilidad") ||
      lowerQuery.includes("gasto") ||
      lowerQuery.includes("egreso") ||
      lowerQuery.includes("impuesto")
    ) {
      return `En **'Finanzas y Contabilidad'** encontrarás:\n\n📈 Gráficos de flujo de caja mensual\n📊 Comparación ingresos vs egresos\n💸 Gestión de gastos e impuestos\n📋 Cálculo de margen bruto\n\n${totalFacturado > 0 ? `Con tu facturación actual de $${totalFacturado.toLocaleString("es-CL")}, te recomiendo revisar tus egresos para tener una foto completa de tu situación financiera.` : "Empieza registrando prestaciones para ver tus métricas financieras."}`;
    }

    if (
      lowerQuery.includes("clinica") ||
      lowerQuery.includes("institucion") ||
      lowerQuery.includes("donde trabajo")
    ) {
      if (instituciones.length > 0) {
        return `Según tus prestaciones, trabajas en:\n${instituciones.map((i) => `  • ${i}`).join("\n")}\n\nPuedes gestionar tus clínicas en la sección **'Clínicas'**, donde configuras formato de trabajo (honorarios, contrato, porcentaje) y datos de contacto de cada una.`;
      }
      return "Ve a la sección **'Clínicas'** para agregar los centros donde trabajas. Así podrás configurar formatos de cobro y tener mejor trazabilidad.";
    }

    if (
      lowerQuery.includes("reporte") ||
      lowerQuery.includes("contador") ||
      lowerQuery.includes("declaracion") ||
      lowerQuery.includes("sii")
    ) {
      return `En **'Reportes'** puedes generar:\n\n📄 Balance mensual y estado de resultados\n📋 Libro de ingresos\n🏛 Reporte fiscal SII\n📊 Análisis de prestaciones y clínicas\n\nPuedes exportar en PDF, Excel o CSV para enviar a tu contador. ${totalPrestaciones > 0 ? "Ya tienes datos suficientes para generar un reporte." : ""}`;
    }

    if (
      lowerQuery.includes("calendario") ||
      lowerQuery.includes("agenda") ||
      lowerQuery.includes("cita")
    ) {
      return "En **'Calendario'** puedes gestionar tu agenda médica:\n\n📅 Agregar consultas, cirugías y visitas\n👤 Registrar nombre del paciente\n📍 Indicar ubicación y horario\n📝 Agregar notas por evento\n\nEs ideal para planificar tu semana entre múltiples clínicas.";
    }

    if (
      lowerQuery.includes("hola") ||
      lowerQuery.includes("ayuda") ||
      lowerQuery.includes("qué puedes")
    ) {
      return `¡Hola! Soy tu copiloto BEPAMED. Puedo ayudarte con:\n\n📊 **"¿Cómo voy?"** - Tu resumen financiero actual\n🧾 **"¿Qué boletas tengo pendientes?"** - Estado de facturación\n💰 **"¿Cuánto he facturado?"** - Totales y desglose\n🏥 **"¿Dónde trabajo?"** - Tus clínicas\n📋 **"Generar reporte"** - Para tu contador\n\nPregúntame lo que necesites.`;
    }

    if (
      lowerQuery.includes("cuanto") ||
      lowerQuery.includes("cuánto") ||
      lowerQuery.includes("total") ||
      lowerQuery.includes("facturado") ||
      lowerQuery.includes("mes")
    ) {
      if (totalPrestaciones === 0)
        return "Aún no tienes prestaciones registradas. Agrega tus primeros servicios para ver tus totales.";
      return `Aquí tienes tus números:\n\n💰 **Total facturado:** $${totalFacturado.toLocaleString("es-CL")}\n⏳ **Pendiente:** $${totalPendiente.toLocaleString("es-CL")}\n✅ **Cobrado:** $${(totalFacturado - totalPendiente).toLocaleString("es-CL")}\n📊 **Promedio por prestación:** $${Math.round(totalFacturado / totalPrestaciones).toLocaleString("es-CL")}`;
    }

    return `Entiendo tu consulta. Como tu copiloto financiero, puedo ayudarte con:\n\n• **"¿Cómo voy?"** - Resumen de tu situación\n• **"Boletas pendientes"** - Qué falta por facturar\n• **"Agregar prestación"** - Cómo registrar servicios\n• **"Reporte para contador"** - Generar documentos\n• **"Mis finanzas"** - Estado de cuenta\n\n${totalPrestaciones > 0 ? `Actualmente tienes ${totalPrestaciones} prestaciones por $${totalFacturado.toLocaleString("es-CL")}.` : "Empieza registrando tus prestaciones para que pueda darte información personalizada."}\n\n¿En qué te puedo ayudar?`;
  };

  const getAIResponse = async (userQuery: string): Promise<string> => {
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY;

    if (!apiKey) {
      return getMockResponse(userQuery);
    }

    let contextInfo = "";
    if (activeSection) {
      contextInfo += `\nEl usuario está actualmente en la sección: ${activeSection}.`;
    }
    if (prestaciones.length > 0) {
      const totalPrestaciones = prestaciones.length;
      const prestacionesPagadas = prestaciones.filter((p) => p.estado === "pagada").length;
      const totalFacturado = prestaciones.reduce((sum, p) => sum + Number(p.monto || 0), 0);
      contextInfo += `\nEl usuario tiene ${totalPrestaciones} prestaciones registradas, ${prestacionesPagadas} pagadas, con un total facturado de $${totalFacturado.toLocaleString("es-CL")}.`;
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
              .map((m) => ({ role: m.role, content: m.content })),
            { role: "user", content: userQuery },
          ],
          max_tokens: 500,
          temperature: 0.7,
        }),
      });

      if (!response.ok) throw new Error("Error en la API de OpenAI");

      const data = await response.json();
      return data.choices[0]?.message?.content || "No pude generar una respuesta.";
    } catch (error) {
      console.error("Error calling OpenAI:", error);
      return getMockResponse(userQuery);
    }
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: trimmed,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await getAIResponse(trimmed);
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
        content: "Lo siento, hubo un error al procesar tu consulta. Por favor, intenta de nuevo.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = () => sendMessage(input);

  const handleQuickAction = (action: string) => sendMessage(action);

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-center gap-2.5 px-4 py-3 border-b shrink-0">
        <div className="bg-gradient-to-br from-primary to-primary/70 p-1.5 rounded-lg">
          <Sparkles className="h-4 w-4 text-primary-foreground" />
        </div>
        <span className="font-semibold text-sm tracking-tight">Copiloto</span>
        <span className="flex items-center gap-1 ml-auto">
          <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-xs text-muted-foreground">activo</span>
        </span>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 px-3 py-3" ref={scrollAreaRef}>
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                "flex gap-2.5",
                message.role === "user" ? "justify-end" : "justify-start"
              )}
            >
              {message.role === "assistant" && (
                <div className="flex-shrink-0 w-7 h-7 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center mt-0.5">
                  <Sparkles className="h-3.5 w-3.5 text-primary-foreground" />
                </div>
              )}
              <div
                className={cn(
                  "rounded-2xl px-3.5 py-2.5 max-w-[82%] text-sm",
                  message.role === "user"
                    ? "bg-primary text-primary-foreground rounded-tr-sm"
                    : "bg-muted rounded-tl-sm"
                )}
              >
                <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
                <p className="text-[10px] opacity-60 mt-1 text-right">
                  {formatDate(message.timestamp, "HH:mm")}
                </p>
              </div>
              {message.role === "user" && (
                <div className="flex-shrink-0 w-7 h-7 rounded-full bg-muted border flex items-center justify-center mt-0.5">
                  <span className="text-[11px] font-semibold">
                    {user?.email?.charAt(0).toUpperCase() ?? "U"}
                  </span>
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-2.5 justify-start">
              <div className="flex-shrink-0 w-7 h-7 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center mt-0.5">
                <Sparkles className="h-3.5 w-3.5 text-primary-foreground" />
              </div>
              <div className="bg-muted rounded-2xl rounded-tl-sm px-3.5 py-2.5">
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Quick action chips */}
      <div className="px-3 pt-2 pb-1 shrink-0">
        <div className="flex gap-1.5 overflow-x-auto scrollbar-none pb-1">
          {QUICK_ACTIONS.map((action) => (
            <button
              key={action}
              onClick={() => handleQuickAction(action)}
              disabled={loading}
              className={cn(
                "shrink-0 text-xs px-3 py-1 rounded-full border border-border",
                "bg-background hover:bg-primary/10 hover:border-primary/40",
                "transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
                "whitespace-nowrap"
              )}
            >
              {action}
            </button>
          ))}
        </div>
      </div>

      {/* Input area */}
      <div className="px-3 pb-3 pt-1 shrink-0 border-t">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex gap-2 mt-2"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Pregúntame algo o pídeme una acción..."
            disabled={loading}
            className="flex-1 text-sm h-9"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
          />
          <Button
            type="submit"
            disabled={loading || !input.trim()}
            size="icon"
            className="h-9 w-9 shrink-0"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
};
