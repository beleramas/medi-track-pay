import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, RefreshCw, BarChart3, CheckCircle2 } from "lucide-react";

const steps = [
  {
    step: 1,
    title: "Registra tus Prestaciones",
    description: "Agrega tus servicios médicos manualmente o importa desde CSV. Carga rápida y sencilla.",
    icon: Upload,
    color: "primary",
  },
  {
    step: 2,
    title: "Sincroniza Automáticamente",
    description: "Conecta con clínicas, isapres y bancos para sincronización automática de pagos.",
    icon: RefreshCw,
    color: "secondary",
  },
  {
    step: 3,
    title: "Visualiza y Analiza",
    description: "Dashboard completo con gráficos, estadísticas y proyecciones de tus ingresos.",
    icon: BarChart3,
    color: "primary",
  },
  {
    step: 4,
    title: "Gestiona tus Finanzas",
    description: "Reportes profesionales, alertas inteligentes y control total de tu patrimonio.",
    icon: CheckCircle2,
    color: "secondary",
  },
];

export const HowItWorks = () => {
  return (
    <section className="py-12 sm:py-16 md:py-20 bg-background">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="text-center mb-10 sm:mb-12 md:mb-16 space-y-3 sm:space-y-4">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold px-4">
            Cómo funciona{" "}
            <span className="bg-gradient-hero bg-clip-text text-transparent">
              BEPAMED
            </span>
          </h2>
          <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
            En 4 simples pasos, tendrás control total de tus honorarios médicos
          </p>
        </div>

        <div className="relative">
          {/* Línea conectora (desktop) */}
          <div className="hidden lg:block absolute top-20 sm:top-24 left-0 right-0 h-0.5 bg-gradient-hero opacity-20" />
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
            {steps.map((item, index) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="relative">
                  <Card className="border-2 hover:shadow-lg transition-all duration-300 hover:-translate-y-2">
                    <CardHeader className="pb-3 sm:pb-4">
                      <div className="flex items-center justify-between mb-3 sm:mb-4">
                        <div className={`w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-full bg-gradient-hero flex items-center justify-center shadow-soft text-white font-bold text-lg sm:text-xl`}>
                          {item.step}
                        </div>
                        <div className={`w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12 rounded-lg bg-gradient-hero flex items-center justify-center shadow-soft`}>
                          <Icon className="h-5 w-5 sm:h-5 sm:w-5 md:h-6 md:w-6 text-primary-foreground" />
                        </div>
                      </div>
                      <CardTitle className="text-lg sm:text-xl">{item.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-sm sm:text-base leading-relaxed">
                        {item.description}
                      </CardDescription>
                    </CardContent>
                  </Card>
                  
                  {/* Flecha conectora (desktop) */}
                  {index < steps.length - 1 && (
                    <div className="hidden lg:block absolute top-20 sm:top-24 -right-4 z-10">
                      <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-gradient-hero flex items-center justify-center">
                        <div className="w-0 h-0 border-l-[10px] sm:border-l-[12px] border-l-primary-foreground border-t-[5px] sm:border-t-[6px] border-t-transparent border-b-[5px] sm:border-b-[6px] border-b-transparent"></div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

