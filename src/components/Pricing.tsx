import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

const plans = [
  {
    name: "Gratis",
    price: "$0",
    period: "por siempre",
    description: "Perfecto para comenzar",
    features: [
      "Hasta 50 prestaciones/mes",
      "Dashboard básico",
      "Importación CSV",
      "Reportes básicos",
      "Soporte por email",
    ],
    cta: "Comenzar Gratis",
    popular: false,
  },
  {
    name: "Profesional",
    price: "$29.900",
    period: "por mes",
    description: "Para profesionales independientes",
    features: [
      "Prestaciones ilimitadas",
      "Dashboard completo con gráficos",
      "Conexiones automáticas (SII, Banco, Isapres)",
      "Reportes profesionales",
      "Alertas inteligentes",
      "Soporte prioritario",
      "BEPAMED Bank básico",
    ],
    cta: "Comenzar Prueba",
    popular: true,
  },
  {
    name: "Enterprise",
    price: "Personalizado",
    period: "consultar",
    description: "Para clínicas y grupos médicos",
    features: [
      "Todo lo de Profesional",
      "Múltiples usuarios",
      "Gestión de equipo",
      "API personalizada",
      "Integraciones avanzadas",
      "Soporte dedicado 24/7",
      "BEPAMED Bank completo",
      "Asesoría personalizada",
    ],
    cta: "Contactar Ventas",
    popular: false,
  },
];

export const Pricing = () => {
  return (
    <section className="py-12 sm:py-16 md:py-20 bg-background">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="text-center mb-10 sm:mb-12 md:mb-16 space-y-3 sm:space-y-4">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold px-4">
            Planes que se adaptan a{" "}
            <span className="bg-gradient-hero bg-clip-text text-transparent">
              tu práctica
            </span>
          </h2>
          <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
            Elige el plan perfecto para tu nivel de práctica médica
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <Card
              key={index}
              className={`relative border-2 hover:shadow-xl transition-all duration-300 ${
                plan.popular
                  ? "border-primary shadow-lg lg:scale-105"
                  : "hover:-translate-y-2"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 sm:-top-4 left-1/2 -translate-x-1/2">
                  <Badge className="bg-gradient-hero text-primary-foreground px-3 sm:px-4 py-1 text-xs sm:text-sm">
                    <Sparkles className="h-2.5 w-2.5 sm:h-3 sm:w-3 mr-1" />
                    Más Popular
                  </Badge>
                </div>
              )}
              <CardHeader className="pb-3 sm:pb-4">
                <CardTitle className="text-xl sm:text-2xl mb-1 sm:mb-2">{plan.name}</CardTitle>
                <CardDescription className="text-sm sm:text-base">{plan.description}</CardDescription>
                <div className="mt-4 sm:mt-6">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl sm:text-4xl font-bold">{plan.price}</span>
                    {plan.price !== "Personalizado" && (
                      <span className="text-sm sm:text-base text-muted-foreground">/{plan.period}</span>
                    )}
                  </div>
                  {plan.price === "Personalizado" && (
                    <p className="text-xs sm:text-sm text-muted-foreground mt-1 sm:mt-2">{plan.period}</p>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4 sm:space-y-6">
                <ul className="space-y-2 sm:space-y-3">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start gap-2 sm:gap-3">
                      <Check className="h-4 w-4 sm:h-5 sm:w-5 text-success mt-0.5 flex-shrink-0" />
                      <span className="text-xs sm:text-sm leading-relaxed">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  className={`w-full text-sm sm:text-base ${plan.popular ? "bg-gradient-hero" : ""}`}
                  variant={plan.popular ? "default" : "outline"}
                  size="lg"
                  asChild
                >
                  <Link to="/auth">{plan.cta}</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-12 text-center">
          <p className="text-sm text-muted-foreground">
            Todos los planes incluyen prueba gratuita de 14 días • Sin tarjeta de crédito requerida
          </p>
        </div>
      </div>
    </section>
  );
};


