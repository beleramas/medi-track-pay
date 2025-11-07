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
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-4xl font-bold">
            Planes que se adaptan a{" "}
            <span className="bg-gradient-hero bg-clip-text text-transparent">
              tu práctica
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Elige el plan perfecto para tu nivel de práctica médica
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <Card
              key={index}
              className={`relative border-2 hover:shadow-xl transition-all duration-300 ${
                plan.popular
                  ? "border-primary shadow-lg scale-105"
                  : "hover:-translate-y-2"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <Badge className="bg-gradient-hero text-primary-foreground px-4 py-1">
                    <Sparkles className="h-3 w-3 mr-1" />
                    Más Popular
                  </Badge>
                </div>
              )}
              <CardHeader>
                <CardTitle className="text-2xl mb-2">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
                <div className="mt-6">
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    {plan.price !== "Personalizado" && (
                      <span className="text-muted-foreground">/{plan.period}</span>
                    )}
                  </div>
                  {plan.price === "Personalizado" && (
                    <p className="text-sm text-muted-foreground mt-2">{plan.period}</p>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <ul className="space-y-3">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start gap-3">
                      <Check className="h-5 w-5 text-success mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  className={`w-full ${plan.popular ? "bg-gradient-hero" : ""}`}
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


