import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, Bell, FileText, TrendingUp, Shield, Zap, Bot, Sparkles } from "lucide-react";

const features = [
  {
    icon: Bot,
    title: "Asistente de IA",
    description: "Asistente virtual inteligente que responde todas tus preguntas sobre gestión, finanzas y contabilidad médica. Siempre disponible para ayudarte.",
  },
  {
    icon: BarChart3,
    title: "Dashboard Inteligente",
    description: "Consolida todas tus prestaciones de múltiples clínicas con análisis automático y visualizaciones en tiempo real.",
  },
  {
    icon: TrendingUp,
    title: "Finanzas Automatizadas",
    description: "Flujo de caja, ingresos vs egresos, impuestos y proyecciones calculados automáticamente con IA.",
  },
  {
    icon: Bell,
    title: "Alertas Inteligentes",
    description: "Notificaciones automáticas cuando tus prestaciones cambien de estado o se acerque un pago importante.",
  },
  {
    icon: FileText,
    title: "Gestión Simplificada",
    description: "Carga manual o importa desde CSV. El asistente de IA te guía en cada paso del proceso.",
  },
  {
    icon: Shield,
    title: "Seguridad Garantizada",
    description: "Tus datos están protegidos con encriptación de nivel bancario y cumplimiento HIPAA.",
  },
];

export const Features = () => {
  return (
    <section className="py-12 sm:py-16 md:py-20 bg-muted/50">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="text-center mb-10 sm:mb-12 md:mb-16 space-y-3 sm:space-y-4">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold px-4">
              Potenciado por{" "}
              <span className="bg-gradient-hero bg-clip-text text-transparent">
                Inteligencia Artificial
              </span>
            </h2>
          </div>
          <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
            Un SaaS acelerado con IA que transforma cómo gestionas tus honorarios médicos y finanzas. Tu asistente virtual siempre está listo para ayudarte.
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
