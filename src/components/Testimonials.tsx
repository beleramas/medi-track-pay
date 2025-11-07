import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Dr. María González",
    role: "Cirujana General",
    clinica: "Clínica Las Condes",
    content: "BEPAMED ha transformado completamente cómo gestiono mis honorarios. Antes pasaba horas en Excel, ahora tengo todo automático y con proyecciones precisas.",
    rating: 5,
    avatar: "MG",
  },
  {
    name: "Dr. Carlos Martínez",
    role: "Anestesiólogo",
    clinica: "Clínica Alemana",
    content: "La conexión con múltiples clínicas me ahorra muchísimo tiempo. Los reportes para mi contador son perfectos y el dashboard es súper intuitivo.",
    rating: 5,
    avatar: "CM",
  },
  {
    name: "Dra. Ana Fernández",
    role: "Cardióloga",
    clinica: "Hospital Clínico",
    content: "Las alertas de pagos pendientes son un salvavidas. Ya no se me olvida ninguna factura y puedo proyectar mis ingresos con confianza.",
    rating: 5,
    avatar: "AF",
  },
];

export const Testimonials = () => {
  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-4xl font-bold">
            Lo que dicen nuestros{" "}
            <span className="bg-gradient-hero bg-clip-text text-transparent">
              usuarios
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Profesionales de la salud que confían en BEPAMED para gestionar sus honorarios
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="border-2 hover:shadow-lg transition-all duration-300">
              <CardContent className="pt-6">
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-warning text-warning" />
                  ))}
                </div>
                <p className="text-muted-foreground mb-6 italic">
                  "{testimonial.content}"
                </p>
                <div className="flex items-center gap-3">
                  <Avatar className="bg-gradient-hero">
                    <AvatarFallback className="bg-gradient-hero text-primary-foreground font-semibold">
                      {testimonial.avatar}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">{testimonial.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {testimonial.role}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {testimonial.clinica}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};


