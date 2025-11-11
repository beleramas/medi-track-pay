import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export const CTA = () => {
  return (
    <section className="py-12 sm:py-16 md:py-20">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-hero p-8 sm:p-12 md:p-16 lg:p-20 shadow-large">
          <div className="absolute inset-0 bg-grid-white/10" />
          
          <div className="relative text-center space-y-6 sm:space-y-8 max-w-3xl mx-auto">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-primary-foreground px-4">
              Comienza con tu asistente de IA para gestión médica
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-primary-foreground/90 px-4">
              Únete a profesionales que ya confían en BEPAMED, el SaaS acelerado con IA que transforma cómo gestionas tus finanzas médicas.
            </p>
            
            <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
              <Button 
                size="lg"
                className="bg-background text-primary hover:bg-background/90 shadow-medium text-sm sm:text-base w-full sm:w-auto"
                asChild
              >
                <Link to="/auth">
                  Crear Cuenta Gratis
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
