import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";
import heroImage from "@/assets/hero-medical.jpg";

export const Hero = () => {
  return (
    <section className="relative pt-32 pb-20 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-secondary/5" />
      
      <div className="container mx-auto px-4 relative">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="space-y-4">
              <h1 className="text-5xl lg:text-6xl font-bold leading-tight">
                Transparencia total en tus{" "}
                <span className="bg-gradient-hero bg-clip-text text-transparent">
                  pagos médicos
                </span>
              </h1>
              <p className="text-xl text-muted-foreground">
                La plataforma que necesitas para tener trazabilidad completa de tus honorarios médicos en múltiples clínicas y aseguradoras.
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-secondary" />
                <span className="text-foreground">Visualiza todas tus prestaciones en un solo lugar</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-secondary" />
                <span className="text-foreground">Proyección de pagos futuros en tiempo real</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-secondary" />
                <span className="text-foreground">Alertas automáticas de cambios de estado</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-4">
              <Link to="/auth">
                <Button variant="hero" size="xl" className="group">
                  Comenzar Ahora
                  <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Button variant="outline" size="xl">
                Ver Demo
              </Button>
            </div>

            <p className="text-sm text-muted-foreground">
              ✓ Sin tarjeta de crédito  ✓ Configuración en minutos  ✓ Soporte 24/7
            </p>
          </div>

          <div className="relative">
            <div className="absolute inset-0 bg-gradient-hero opacity-20 blur-3xl rounded-full" />
            <img
              src={heroImage}
              alt="Dashboard médico BEPAMED"
              className="relative rounded-2xl shadow-large border border-border"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
