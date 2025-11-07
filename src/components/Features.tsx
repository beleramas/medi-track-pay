import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, Bell, FileText, TrendingUp, Shield, Zap } from "lucide-react";

const features = [
  {
    icon: BarChart3,
    title: "Dashboard Unificado",
    description: "Consolida todas tus prestaciones de múltiples clínicas en una vista clara y organizada.",
  },
  {
    icon: TrendingUp,
    title: "Proyección de Ingresos",
    description: "Visualiza cuánto vas a recibir y cuándo, con cálculos automáticos basados en tu historial.",
  },
  {
    icon: Bell,
    title: "Alertas Inteligentes",
    description: "Recibe notificaciones cuando tus prestaciones cambien de estado o se acerque un pago.",
  },
  {
    icon: FileText,
    title: "Carga Simplificada",
    description: "Sube tus datos manualmente o importa archivos CSV de forma rápida y segura.",
  },
  {
    icon: Shield,
    title: "Seguridad Garantizada",
    description: "Tus datos están protegidos con encriptación de nivel bancario y cumplimiento HIPAA.",
  },
  {
    icon: Zap,
    title: "Actualizaciones en Tiempo Real",
    description: "Información siempre actualizada sobre el estado de tus pagos y prestaciones.",
  },
];

export const Features = () => {
  return (
    <section className="py-12 sm:py-16 md:py-20 bg-muted/50">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="text-center mb-10 sm:mb-12 md:mb-16 space-y-3 sm:space-y-4">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold px-4">
            Todo lo que necesitas para{" "}
            <span className="bg-gradient-hero bg-clip-text text-transparent">
              gestionar tus honorarios
            </span>
          </h2>
          <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
            Una plataforma completa diseñada específicamente para profesionales de la salud.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="border-border hover:shadow-medium transition-all duration-200 hover:-translate-y-1">
              <CardHeader className="pb-3 sm:pb-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-hero rounded-lg flex items-center justify-center mb-3 sm:mb-4 shadow-soft">
                  <feature.icon className="h-5 w-5 sm:h-6 sm:w-6 text-primary-foreground" />
                </div>
                <CardTitle className="text-base sm:text-lg">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm sm:text-base">{feature.description}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
