import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { DashboardPreview } from "@/components/DashboardPreview";
import { Badge } from "@/components/ui/badge";

export const Hero = () => {
  return (
    <section className="relative pt-24 sm:pt-28 md:pt-32 pb-12 sm:pb-16 md:pb-20 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-secondary/5" />
      
      <div className="container mx-auto px-4 sm:px-6 relative">
        <div className="grid lg:grid-cols-2 gap-8 sm:gap-10 lg:gap-12 items-center">
          <div className="space-y-6 sm:space-y-8">
            <div className="space-y-3 sm:space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Badge className="bg-gradient-hero text-primary-foreground px-3 py-1">
                  <Sparkles className="h-3 w-3 mr-1" />
                  SaaS Acelerado con IA
                </Badge>
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                Tu{" "}
                <span className="bg-gradient-hero bg-clip-text text-transparent">
                  asistente de IA
                </span>
                {" "}para gestión y finanzas médicas
              </h1>
              <p className="text-base sm:text-lg md:text-xl text-muted-foreground">
                BEPAMED es un SaaS potenciado por inteligencia artificial que te ayuda a gestionar tus honorarios médicos, finanzas y contabilidad con un asistente virtual siempre disponible.
              </p>
            </div>

            <div className="space-y-2 sm:space-y-3">
              <div className="flex items-start sm:items-center gap-2 sm:gap-3">
                <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-secondary mt-0.5 sm:mt-0 flex-shrink-0" />
                <span className="text-sm sm:text-base text-foreground">
                  <strong>Asistente de IA:</strong> Pregunta lo que necesites y obtén respuestas instantáneas sobre tu gestión
                </span>
              </div>
              <div className="flex items-start sm:items-center gap-2 sm:gap-3">
                <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-secondary mt-0.5 sm:mt-0 flex-shrink-0" />
                <span className="text-sm sm:text-base text-foreground">
                  <strong>Gestión inteligente:</strong> Dashboard completo con análisis automático de tus prestaciones y finanzas
                </span>
              </div>
              <div className="flex items-start sm:items-center gap-2 sm:gap-3">
                <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-secondary mt-0.5 sm:mt-0 flex-shrink-0" />
                <span className="text-sm sm:text-base text-foreground">
                  <strong>Finanzas automatizadas:</strong> Flujo de caja, impuestos e ingresos calculados automáticamente
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4">
              <Button variant="hero" size="lg" className="group w-full sm:w-auto sm:text-lg" asChild>
                <Link to="/auth">
                  Comenzar Ahora
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" className="w-full sm:w-auto sm:text-lg">
                Ver Demo
              </Button>
            </div>

            <p className="text-xs sm:text-sm text-muted-foreground">
              ✓ Sin tarjeta de crédito  ✓ Configuración en minutos  ✓ Soporte 24/7
            </p>
          </div>

          <div className="relative mt-8 lg:mt-0">
            <div className="absolute inset-0 bg-gradient-hero opacity-20 blur-3xl rounded-full" />
            <div className="hidden lg:block">
              <DashboardPreview />
            </div>
            <div className="lg:hidden">
              <div className="aspect-video bg-muted/50 rounded-lg border-2 border-border flex items-center justify-center">
                <p className="text-sm text-muted-foreground">Vista previa del dashboard</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
