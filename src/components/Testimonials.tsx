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
    <section className="py-12 sm:py-16 md:py-20 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="text-center mb-10 sm:mb-12 md:mb-16 space-y-3 sm:space-y-4">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold px-4">
            Lo que dicen nuestros{" "}
            <span className="bg-gradient-hero bg-clip-text text-transparent">
              usuarios
            </span>
          </h2>
          <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
            Profesionales de la salud que confían en BEPAMED para gestionar sus honorarios
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="border-2 hover:shadow-lg transition-all duration-300">
              <CardContent className="pt-4 sm:pt-6">
                <div className="flex items-center gap-1 mb-3 sm:mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 sm:h-5 sm:w-5 fill-warning text-warning" />
                  ))}
                </div>
                <p className="text-sm sm:text-base text-muted-foreground mb-4 sm:mb-6 italic leading-relaxed">
                  "{testimonial.content}"
                </p>
                <div className="flex items-center gap-2 sm:gap-3">
                  <Avatar className="bg-gradient-hero h-10 w-10 sm:h-12 sm:w-12">
                    <AvatarFallback className="bg-gradient-hero text-primary-foreground font-semibold text-sm sm:text-base">
                      {testimonial.avatar}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm sm:text-base truncate">{testimonial.name}</p>
                    <p className="text-xs sm:text-sm text-muted-foreground truncate">
                      {testimonial.role}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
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


