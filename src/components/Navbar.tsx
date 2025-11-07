import { Button } from "@/components/ui/button";
import { Activity } from "lucide-react";
import { Link } from "react-router-dom";

export const Navbar = () => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14 sm:h-16">
          <Link to="/" className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-gradient-hero p-1.5 sm:p-2 rounded-lg shadow-soft">
              <Activity className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6 text-primary-foreground" />
            </div>
            <span className="text-lg sm:text-xl font-bold bg-gradient-hero bg-clip-text text-transparent">
              BEPAMED
            </span>
          </Link>
          
          <div className="flex items-center gap-2 sm:gap-4">
            <Button variant="ghost" size="sm" className="text-xs sm:text-sm" asChild>
              <Link to="/auth">Iniciar Sesión</Link>
            </Button>
            <Button variant="default" size="sm" className="text-xs sm:text-sm" asChild>
              <Link to="/auth">Comenzar Gratis</Link>
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
};
