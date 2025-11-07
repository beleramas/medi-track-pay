import { Activity } from "lucide-react";
import { Link } from "react-router-dom";

export const Footer = () => {
  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
          <div className="space-y-3 sm:space-y-4 sm:col-span-2 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="bg-gradient-hero p-1.5 sm:p-2 rounded-lg shadow-soft">
                <Activity className="h-4 w-4 sm:h-5 sm:w-5 text-primary-foreground" />
              </div>
              <span className="text-base sm:text-lg font-bold bg-gradient-hero bg-clip-text text-transparent">
                BEPAMED
              </span>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-xs">
              Trazabilidad y transparencia en pagos médicos para profesionales de la salud.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-3 sm:mb-4 text-sm sm:text-base">Producto</h3>
            <ul className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm text-muted-foreground">
              <li><Link to="/" className="hover:text-primary transition-colors">Características</Link></li>
              <li><Link to="/" className="hover:text-primary transition-colors">Precios</Link></li>
              <li><Link to="/" className="hover:text-primary transition-colors">Seguridad</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-3 sm:mb-4 text-sm sm:text-base">Recursos</h3>
            <ul className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm text-muted-foreground">
              <li><Link to="/" className="hover:text-primary transition-colors">Documentación</Link></li>
              <li><Link to="/" className="hover:text-primary transition-colors">Guías</Link></li>
              <li><Link to="/" className="hover:text-primary transition-colors">Soporte</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-3 sm:mb-4 text-sm sm:text-base">Legal</h3>
            <ul className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm text-muted-foreground">
              <li><Link to="/" className="hover:text-primary transition-colors">Privacidad</Link></li>
              <li><Link to="/" className="hover:text-primary transition-colors">Términos</Link></li>
              <li><Link to="/" className="hover:text-primary transition-colors">Cookies</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 sm:mt-12 pt-6 sm:pt-8 border-t border-border text-center text-xs sm:text-sm text-muted-foreground">
          © 2025 BEPAMED. Todos los derechos reservados.
        </div>
      </div>
    </footer>
  );
};
