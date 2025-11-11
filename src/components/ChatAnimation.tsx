import { useState, useEffect } from "react";
import { Bot, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  delay: number;
}

const demoMessagesSets = [
  // Set 1: Cobros y prestaciones
  [
    {
      id: "1",
      role: "user" as const,
      content: "¿Cuánto tengo pendiente de cobro este mes?",
      delay: 1500,
    },
    {
      id: "2",
      role: "assistant" as const,
      content: "Este mes tienes $4.500.000 pendientes de cobro en 12 prestaciones. La mayoría vencen en los próximos 15 días.",
      delay: 3000,
    },
    {
      id: "3",
      role: "user" as const,
      content: "¿Cómo agrego una nueva prestación?",
      delay: 4500,
    },
    {
      id: "4",
      role: "assistant" as const,
      content: "Ve a la sección 'Prestaciones' y haz clic en 'Agregar Prestación'. Completa los campos: fecha, institución, tipo de servicio, monto y estado. También puedes importar desde CSV.",
      delay: 6000,
    },
  ],
  // Set 2: Finanzas e impuestos
  [
    {
      id: "5",
      role: "user" as const,
      content: "Muéstrame mi flujo de caja del último trimestre",
      delay: 1500,
    },
    {
      id: "6",
      role: "assistant" as const,
      content: "En 'Finanzas y Contabilidad' puedes ver tu flujo de caja mensual. El último trimestre tuviste ingresos de $12.5M y egresos de $3.2M, con un flujo neto positivo de $9.3M.",
      delay: 3000,
    },
    {
      id: "7",
      role: "user" as const,
      content: "¿Cuánto debo pagar de impuestos este año?",
      delay: 4500,
    },
    {
      id: "8",
      role: "assistant" as const,
      content: "Basado en tus ingresos, estimamos aproximadamente $2.1M en impuestos para este año (10.5% sobre ingresos). Esto incluye impuestos directos y otros. Consulta con tu contador para cálculos precisos.",
      delay: 6000,
    },
  ],
  // Set 3: Agenda y calendario
  [
    {
      id: "9",
      role: "user" as const,
      content: "¿Cómo se ve mi agenda para la próxima semana?",
      delay: 1500,
    },
    {
      id: "10",
      role: "assistant" as const,
      content: "Tu agenda de la próxima semana:\n\nLunes: 3 consultas (Clínica Las Condes)\nMartes: 2 procedimientos (Clínica Alemana)\nMiércoles: 1 cirugía (Hospital Clínico)\nJueves: 2 consultas (Clínica Las Condes)\nViernes: Libre\n\nTotal: 8 citas programadas. ¿Quieres ver los detalles de alguna?",
      delay: 3000,
    },
    {
      id: "11",
      role: "user" as const,
      content: "¿En qué clínica trabajo más?",
      delay: 5000,
    },
    {
      id: "12",
      role: "assistant" as const,
      content: "Según tus prestaciones, Clínica Las Condes es donde más trabajas con el 35% de tus servicios, seguida de Clínica Alemana con 28% y Hospital Clínico con 22%.",
      delay: 6500,
    },
  ],
  // Set 4: Estadísticas y reportes
  [
    {
      id: "13",
      role: "user" as const,
      content: "¿Cuál es mi mejor mes en facturación?",
      delay: 1500,
    },
    {
      id: "14",
      role: "assistant" as const,
      content: "Tu mejor mes fue octubre con $8.2M facturados. El promedio mensual es de $6.5M. Puedes ver el desglose completo en la sección 'Estadísticas'.",
      delay: 3000,
    },
    {
      id: "15",
      role: "user" as const,
      content: "Necesito un reporte para mi contador",
      delay: 4500,
    },
    {
      id: "16",
      role: "assistant" as const,
      content: "Ve a 'Reportes' y selecciona 'Reporte Contable'. Puedes exportarlo en PDF o Excel con todas tus prestaciones, ingresos, egresos e impuestos del período que necesites.",
      delay: 6000,
    },
  ],
  // Set 5: Alertas y notificaciones
  [
    {
      id: "17",
      role: "user" as const,
      content: "¿Tengo alguna prestación próxima a vencer?",
      delay: 1500,
    },
    {
      id: "18",
      role: "assistant" as const,
      content: "Sí, tienes 5 prestaciones que vencen en los próximos 7 días por un total de $1.8M. Te recomiendo seguirlas de cerca. Puedes ver los detalles en las notificaciones.",
      delay: 3000,
    },
    {
      id: "19",
      role: "user" as const,
      content: "¿Cómo configuro alertas automáticas?",
      delay: 4500,
    },
    {
      id: "20",
      role: "assistant" as const,
      content: "Las alertas están activas automáticamente. Te notificamos cuando cambia el estado de una prestación o cuando se acerca una fecha de pago. Puedes ajustar las preferencias en 'Ajustes'.",
      delay: 6000,
    },
  ],
];

// Seleccionar un set aleatorio al inicio
const getRandomSet = () => {
  return demoMessagesSets[Math.floor(Math.random() * demoMessagesSets.length)];
};

export const ChatAnimation = () => {
  const [visibleMessages, setVisibleMessages] = useState<ChatMessage[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(true);
  const [currentSet, setCurrentSet] = useState<ChatMessage[]>(() => getRandomSet());

  // Efecto para mostrar mensajes con delays
  useEffect(() => {
    if (!isAnimating) return;
    
    if (currentIndex >= currentSet.length) {
      setIsAnimating(false);
      return;
    }

    const message = currentSet[currentIndex];
    // Calcular delay relativo desde el mensaje anterior
    const prevDelay = currentIndex > 0 ? currentSet[currentIndex - 1].delay : 0;
    const delay = message.delay - prevDelay;
    
    const timer = setTimeout(() => {
      setVisibleMessages((prev) => [...prev, message]);
      setCurrentIndex((prev) => prev + 1);
    }, Math.max(delay, 1200)); // Mínimo 1.2 segundos entre mensajes

    return () => clearTimeout(timer);
  }, [currentIndex, isAnimating, currentSet]);

  // Reiniciar animación cada 15 segundos con un nuevo set aleatorio
  useEffect(() => {
    const resetTimer = setInterval(() => {
      setVisibleMessages([]);
      setCurrentIndex(0);
      setCurrentSet(getRandomSet());
      setIsAnimating(true);
    }, 15000);

    return () => clearInterval(resetTimer);
  }, []);

  // Asegurar que siempre haya un set válido
  if (!currentSet || currentSet.length === 0) {
    return (
      <div className="relative w-full max-w-2xl mx-auto my-8 p-8 bg-muted/50 rounded-xl border-2 border-border text-center">
        <p className="text-muted-foreground">Cargando animación del chat...</p>
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-2xl mx-auto my-8">
      {/* Mockup del chat */}
      <div className="bg-background rounded-xl border-2 border-border shadow-xl overflow-hidden">
        {/* Header del chat */}
        <div className="bg-gradient-hero px-4 py-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary-foreground/20 flex items-center justify-center">
            <Bot className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h3 className="font-semibold text-primary-foreground text-sm">Asistente de IA</h3>
            <p className="text-xs text-primary-foreground/80">Siempre disponible</p>
          </div>
          <div className="ml-auto">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          </div>
        </div>

        {/* Área de mensajes */}
        <div className="h-[400px] overflow-y-auto p-4 space-y-4 bg-muted/30">
          {/* Mensaje inicial */}
          <div className="flex gap-3 justify-start">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-hero flex items-center justify-center">
              <Bot className="h-4 w-4 text-primary-foreground" />
            </div>
            <div className="bg-muted rounded-lg px-4 py-2 max-w-[80%]">
              <p className="text-sm">¡Hola! Soy tu asistente de BEPAMED. ¿En qué puedo ayudarte?</p>
            </div>
          </div>

          {/* Mensajes animados */}
          {visibleMessages.map((message, index) => (
            <div
              key={message.id}
              className={cn(
                "flex gap-3 animate-in fade-in slide-in-from-bottom-4 duration-500",
                message.role === "user" ? "justify-end" : "justify-start"
              )}
              style={{ animationDelay: `${index * 100}ms` }}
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
              </div>
              {message.role === "user" && (
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                  <User className="h-4 w-4 text-muted-foreground" />
                </div>
              )}
            </div>
          ))}

          {/* Indicador de escritura */}
          {isAnimating && currentIndex < currentSet.length && (
            <div className="flex gap-3 justify-start animate-in fade-in duration-300">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-hero flex items-center justify-center">
                <Bot className="h-4 w-4 text-primary-foreground" />
              </div>
              <div className="bg-muted rounded-lg px-4 py-2">
                <div className="flex gap-1">
                  <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "0ms" }} />
                  <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "150ms" }} />
                  <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input del chat (estático) */}
        <div className="border-t p-3 bg-background">
          <div className="flex gap-2">
            <div className="flex-1 bg-muted rounded-lg px-4 py-2 text-sm text-muted-foreground">
              Escribe tu pregunta...
            </div>
            <div className="w-10 h-10 rounded-lg bg-gradient-hero flex items-center justify-center">
              <Bot className="h-5 w-5 text-primary-foreground" />
            </div>
          </div>
        </div>
      </div>

      {/* Badge flotante */}
      <div className="absolute -top-4 -right-4 bg-gradient-hero text-primary-foreground px-3 py-1 rounded-full text-xs font-semibold shadow-lg animate-pulse">
        <Bot className="h-3 w-3 inline mr-1" />
        En Vivo
      </div>
    </div>
  );
};

