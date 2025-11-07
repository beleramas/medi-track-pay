import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  TrendingUp,
  PiggyBank,
  Users,
  Briefcase,
  Shield,
  ArrowRight,
  CreditCard,
  DollarSign,
  BarChart3,
  Target,
} from "lucide-react";

const servicios = [
  {
    id: "gestion-patrimonial",
    titulo: "Gestión Patrimonial",
    descripcion: "Administración profesional de tu patrimonio con estrategias personalizadas para maximizar tus inversiones",
    icon: Briefcase,
    badge: "Premium",
    color: "primary",
  },
  {
    id: "fondos-inversion",
    titulo: "Fondos de Inversión",
    descripcion: "Accede a una cartera diversificada de fondos de inversión con rentabilidades competitivas",
    icon: TrendingUp,
    badge: "Disponible",
    color: "success",
  },
  {
    id: "club-deals",
    titulo: "Club Deals",
    descripcion: "Participa en oportunidades de inversión exclusivas junto a otros profesionales de la salud",
    icon: Users,
    badge: "Exclusivo",
    color: "secondary",
  },
  {
    id: "asesoria-patrimonial",
    titulo: "Asesoría Patrimonial",
    descripcion: "Asesoramiento personalizado de expertos financieros para planificar tu futuro patrimonial",
    icon: Target,
    badge: "Premium",
    color: "primary",
  },
  {
    id: "seguros",
    titulo: "Seguros y Protección",
    descripcion: "Soluciones de seguros diseñadas específicamente para profesionales de la salud",
    icon: Shield,
    badge: "Disponible",
    color: "success",
  },
  {
    id: "creditos",
    titulo: "Créditos Preferenciales",
    descripcion: "Líneas de crédito con condiciones especiales para médicos y profesionales de la salud",
    icon: DollarSign,
    badge: "Exclusivo",
    color: "secondary",
  },
];

export const BepamedBankTab = () => {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold mb-2">BEPAMED Bank</h2>
        <p className="text-muted-foreground text-lg">
          Soluciones financieras exclusivas para profesionales de la salud
        </p>
      </div>

      {/* Tarjeta de Débito BEPAMED */}
      <div className="flex justify-center py-8">
        <div className="relative w-full max-w-md">
          {/* Efectos de brillo y sombra exterior */}
          <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 via-secondary/20 to-primary/20 rounded-3xl blur-2xl opacity-60 animate-pulse"></div>
          <div className="absolute -inset-2 bg-gradient-to-br from-primary/10 via-transparent to-secondary/10 rounded-3xl"></div>
          
          {/* Proporción real de tarjeta: 85.60mm x 53.98mm (aproximadamente 1.585:1) */}
          <div className="relative aspect-[85.60/53.98] max-w-[360px] mx-auto overflow-hidden rounded-[28px] border border-white/20 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 text-white shadow-[0_20px_60px_-15px_rgba(0,0,0,0.8),0_0_30px_rgba(59,130,246,0.3),inset_0_1px_0_rgba(255,255,255,0.1)] hover:shadow-[0_25px_80px_-15px_rgba(0,0,0,0.9),0_0_40px_rgba(59,130,246,0.4),inset_0_1px_0_rgba(255,255,255,0.2)] transition-all duration-500 hover:scale-[1.02]">
            {/* Patrón de fondo sutil */}
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZyIgeD0iMCIgeT0iMCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMDUpIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZykiLz48L3N2Zz4=')] opacity-30"></div>
            
            {/* Efecto holográfico sutil */}
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent opacity-50"></div>
            <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/10 to-transparent opacity-20"></div>
            
            {/* Contenido de la tarjeta */}
            <div className="relative h-full p-6 flex flex-col justify-between backdrop-blur-sm">
              {/* Parte superior */}
              <div className="flex items-start justify-between mb-4">
                {/* Logo y nombre mejorado */}
                <div className="flex items-center gap-2.5 flex-shrink-0">
                  <div className="w-12 h-12 bg-gradient-to-br from-primary/30 via-primary/20 to-secondary/30 backdrop-blur-md rounded-lg flex items-center justify-center border border-white/30 shadow-lg shadow-primary/20">
                    <CreditCard className="h-6 w-6 text-white drop-shadow-lg" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold tracking-wide text-white drop-shadow-lg leading-tight">BEPAMED</h3>
                    <p className="text-[10px] text-white/90 uppercase tracking-wider font-semibold leading-tight">Bank</p>
                  </div>
                </div>
                
                {/* Chip mejorado con efecto 3D */}
                <div className="relative flex-shrink-0">
                  <div className="w-12 h-12 bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 rounded-lg shadow-xl shadow-amber-500/30 flex items-center justify-center border-2 border-white/30 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/40 via-transparent to-transparent"></div>
                    <div className="absolute inset-0 bg-gradient-to-t from-amber-700/30 to-transparent"></div>
                    <div className="w-7 h-7 bg-gradient-to-br from-white/20 to-transparent rounded border border-white/20"></div>
                  </div>
                  {/* Efecto de brillo en el chip */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-lg animate-pulse"></div>
                </div>
              </div>

              {/* Parte central - Número de tarjeta mejorado */}
              <div className="flex flex-col gap-4 flex-grow justify-center">
                <div className="space-y-2">
                  <span className="font-mono text-xl tracking-[0.15em] text-white drop-shadow-lg font-semibold block leading-tight">
                    1234 5678 9012 3456
                  </span>
                  <div className="h-0.5 w-20 bg-gradient-to-r from-primary/50 via-secondary/50 to-primary/50 rounded-full"></div>
                </div>
                
                {/* Información del titular mejorada */}
                <div className="flex items-end justify-between pt-3">
                  <div className="space-y-1 min-w-0 flex-shrink">
                    <p className="text-[10px] text-white/80 uppercase tracking-wider font-medium leading-tight">Titular</p>
                    <p className="font-bold text-white text-sm tracking-normal drop-shadow leading-tight truncate">Dr. Juan Pérez</p>
                  </div>
                  <div className="text-right space-y-1 flex-shrink-0 ml-4">
                    <p className="text-[10px] text-white/80 uppercase tracking-wider font-medium leading-tight">Válida hasta</p>
                    <p className="font-bold text-white text-sm tracking-normal drop-shadow leading-tight">12/28</p>
                  </div>
                </div>
              </div>

              {/* Parte inferior - Banda magnética y badges mejorados */}
              <div className="pt-3 border-t border-white/20 mt-4">
                <div className="h-8 bg-gradient-to-r from-black/80 via-slate-900/90 to-black/80 rounded shadow-inner mb-2 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"></div>
                  <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent,transparent_2px,rgba(255,255,255,0.03)_2px,rgba(255,255,255,0.03)_4px)]"></div>
                </div>
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="bg-gradient-to-r from-primary/20 via-primary/10 to-secondary/20 border-primary/30 text-white text-[10px] font-semibold px-2 py-0.5 shadow-lg leading-tight">
                    <Shield className="h-2.5 w-2.5 mr-1" />
                    Premium
                  </Badge>
                  <div className="flex items-center gap-1">
                    <div className="w-7 h-5 bg-gradient-to-br from-white/20 to-white/5 rounded border border-white/20 flex items-center justify-center">
                      <span className="text-[8px] font-bold text-white leading-none">CVV</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Efecto de brillo animado */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 opacity-0 hover:opacity-100 transition-opacity duration-1000"></div>
          </div>
        </div>
      </div>

      {/* Servicios Financieros */}
      <div>
        <h3 className="text-2xl font-bold mb-6">Servicios Disponibles</h3>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {servicios.map((servicio) => {
            const Icon = servicio.icon;
            return (
              <Card key={servicio.id} className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-2">
                <CardHeader>
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-lg bg-gradient-hero flex items-center justify-center shadow-soft">
                      <Icon className="h-6 w-6 text-primary-foreground" />
                    </div>
                    <Badge
                      variant={
                        servicio.color === "primary"
                          ? "default"
                          : servicio.color === "success"
                            ? "success"
                            : "secondary"
                      }
                    >
                      {servicio.badge}
                    </Badge>
                  </div>
                  <CardTitle className="text-xl">{servicio.titulo}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base mb-4 min-h-[60px]">
                    {servicio.descripcion}
                  </CardDescription>
                  <Button variant="outline" className="w-full group">
                    Conocer más
                    <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Sección de beneficios */}
      <Card className="bg-gradient-to-br from-primary/5 via-background to-secondary/5 border-2">
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            Beneficios Exclusivos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <BarChart3 className="h-4 w-4 text-primary" />
                </div>
                <h4 className="font-semibold">Sin Comisiones</h4>
              </div>
              <p className="text-sm text-muted-foreground">
                Operaciones sin comisiones en servicios premium
              </p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <TrendingUp className="h-4 w-4 text-primary" />
                </div>
                <h4 className="font-semibold">Rentabilidad</h4>
              </div>
              <p className="text-sm text-muted-foreground">
                Acceso a productos con mejores rentabilidades
              </p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Users className="h-4 w-4 text-primary" />
                </div>
                <h4 className="font-semibold">Red Exclusiva</h4>
              </div>
              <p className="text-sm text-muted-foreground">
                Conecta con otros profesionales de la salud
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

