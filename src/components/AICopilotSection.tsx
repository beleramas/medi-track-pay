import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Bot, MessageSquare, Zap, Brain, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const capabilities = [
  {
    icon: MessageSquare,
    title: "Pregunta en Lenguaje Natural",
    description: "Habla con tu asistente como si fuera un colega. Pregunta sobre prestaciones, finanzas, impuestos o cualquier aspecto de tu gestión.",
  },
  {
    icon: Brain,
    title: "Respuestas Contextuales",
    description: "El asistente conoce en qué sección estás y tus datos. Obtén respuestas personalizadas basadas en tu información real.",
  },
  {
    icon: Zap,
    title: "Análisis Automático",
    description: "Tu asistente analiza automáticamente tus prestaciones, calcula flujo de caja, impuestos y te ayuda a tomar mejores decisiones financieras.",
  },
];

export const AICopilotSection = () => {
  return (
    <section className="py-12 sm:py-16 md:py-20 bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="text-center mb-10 sm:mb-12 md:mb-16 space-y-3 sm:space-y-4">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Bot className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold px-4">
              Tu{" "}
              <span className="bg-gradient-hero bg-clip-text text-transparent">
                Asistente de IA
              </span>
              {" "}siempre disponible
            </h2>
          </div>
          <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto px-4">
            BEPAMED incluye un asistente virtual inteligente que actúa como tu asistente personal para todas tus necesidades de gestión y finanzas médicas. Pregunta lo que necesites y obtén respuestas instantáneas.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8 sm:mb-12">
          {capabilities.map((capability, index) => {
            const Icon = capability.icon;
            return (
              <Card key={index} className="border-2 hover:shadow-lg transition-all duration-300 hover:-translate-y-2">
                <CardHeader>
                  <div className="w-12 h-12 bg-gradient-hero rounded-lg flex items-center justify-center mb-4 shadow-soft">
                    <Icon className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <CardTitle className="text-lg sm:text-xl">{capability.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm sm:text-base leading-relaxed">
                    {capability.description}
                  </CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="bg-gradient-hero rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-12 text-center text-primary-foreground">
          <div className="max-w-2xl mx-auto space-y-4 sm:space-y-6">
            <h3 className="text-xl sm:text-2xl md:text-3xl font-bold">
              ¿Necesitas ayuda con algo específico?
            </h3>
            <p className="text-sm sm:text-base md:text-lg opacity-90">
              Tu asistente de IA está listo para ayudarte con:
            </p>
            <div className="grid sm:grid-cols-2 gap-3 sm:gap-4 text-left max-w-xl mx-auto">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary-foreground" />
                <span className="text-sm sm:text-base">Gestión de prestaciones</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary-foreground" />
                <span className="text-sm sm:text-base">Análisis financiero</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary-foreground" />
                <span className="text-sm sm:text-base">Cálculo de impuestos</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary-foreground" />
                <span className="text-sm sm:text-base">Flujo de caja</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary-foreground" />
                <span className="text-sm sm:text-base">Reportes y estadísticas</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary-foreground" />
                <span className="text-sm sm:text-base">Navegación del app</span>
              </div>
            </div>
            <Button
              variant="secondary"
              size="lg"
              className="mt-4 sm:mt-6 bg-background text-primary hover:bg-background/90"
              asChild
            >
              <Link to="/auth">
                Probar el Asistente Ahora
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

