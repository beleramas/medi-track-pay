import { Activity } from "lucide-react";
import { Link } from "react-router-dom";

export const Footer = () => {
  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="bg-gradient-hero p-2 rounded-lg shadow-soft">
                <Activity className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold bg-gradient-hero bg-clip-text text-transparent">
                BEPAMED
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Trazabilidad y transparencia en pagos médicos para profesionales de la salud.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Producto</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/" className="hover:text-primary transition-colors">Características</Link></li>
              <li><Link to="/" className="hover:text-primary transition-colors">Precios</Link></li>
              <li><Link to="/" className="hover:text-primary transition-colors">Seguridad</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Recursos</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/" className="hover:text-primary transition-colors">Documentación</Link></li>
              <li><Link to="/" className="hover:text-primary transition-colors">Guías</Link></li>
              <li><Link to="/" className="hover:text-primary transition-colors">Soporte</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Legal</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/" className="hover:text-primary transition-colors">Privacidad</Link></li>
              <li><Link to="/" className="hover:text-primary transition-colors">Términos</Link></li>
              <li><Link to="/" className="hover:text-primary transition-colors">Cookies</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border text-center text-sm text-muted-foreground">
          © 2025 BEPAMED. Todos los derechos reservados.
        </div>
      </div>
    </footer>
  );
};
