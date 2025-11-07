import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DollarSign, Clock, CheckCircle, TrendingUp, BarChart3, Building2, Bell } from "lucide-react";
import { cn } from "@/lib/utils";

export const DashboardPreview = () => {
  const [animatedCount, setAnimatedCount] = useState({ total: 0, pendiente: 0, pagado: 0 });
  const [currentPrestacionIndex, setCurrentPrestacionIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [notificationCount, setNotificationCount] = useState(0);

  const previewData = {
    totalFacturado: 12500000,
    pendiente: 4500000,
    pagado: 8000000,
    prestaciones: [
      { fecha: "15/11/2024", institucion: "Clínica Las Condes", tipo: "Consulta", monto: 85000, estado: "pagada" },
      { fecha: "18/11/2024", institucion: "Clínica Alemana", tipo: "Cirugía", monto: 250000, estado: "pendiente" },
      { fecha: "20/11/2024", institucion: "Clínica Las Condes", tipo: "Consulta", monto: 95000, estado: "pendiente" },
      { fecha: "22/11/2024", institucion: "Hospital Clínico", tipo: "Procedimiento", monto: 180000, estado: "bonificada" },
      { fecha: "25/11/2024", institucion: "Clínica Alemana", tipo: "Consulta", monto: 120000, estado: "pendiente" },
    ],
  };

  // Animar contadores
  useEffect(() => {
    const duration = 2000;
    const steps = 60;
    const stepTime = duration / steps;

    const animate = (target: number, key: keyof typeof animatedCount) => {
      let current = 0;
      const increment = target / steps;
      const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
          current = target;
          clearInterval(timer);
        }
        setAnimatedCount((prev) => ({ ...prev, [key]: Math.floor(current) }));
      }, stepTime);
    };

    animate(previewData.totalFacturado, "total");
    animate(previewData.pendiente, "pendiente");
    animate(previewData.pagado, "pagado");

    // Animar barra de progreso
    const progressTimer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 75) return 0;
        return prev + 1;
      });
    }, 50);

    return () => clearInterval(progressTimer);
  }, []);

  // Rotar prestaciones
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentPrestacionIndex((prev) => (prev + 1) % previewData.prestaciones.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Animar notificaciones
  useEffect(() => {
    const interval = setInterval(() => {
      setNotificationCount((prev) => {
        if (prev >= 5) return 0;
        return prev + 1;
      });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const getEstadoBadge = (estado: string) => {
    const variants: Record<string, any> = {
      pendiente: "warning",
      bonificada: "secondary",
      pagada: "success",
    };
    return (
      <Badge variant={variants[estado] || "default"} className="text-xs">
        {estado.charAt(0).toUpperCase() + estado.slice(1)}
      </Badge>
    );
  };

  const displayedPrestaciones = previewData.prestaciones.slice(0, 4);

  return (
    <div className="relative w-full max-w-6xl mx-auto">
      {/* Mockup del navegador/browser */}
      <div className="bg-background rounded-lg border-2 border-border shadow-2xl overflow-hidden">
        {/* Barra del navegador */}
        <div className="bg-muted/50 border-b border-border px-4 py-2 flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/60 animate-pulse" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
            <div className="w-3 h-3 rounded-full bg-green-500/60" />
          </div>
          <div className="flex-1 bg-background rounded px-3 py-1 text-xs text-muted-foreground text-center max-w-xs mx-auto flex items-center justify-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            bepamed.com/dashboard
          </div>
          {notificationCount > 0 && (
            <div className="relative">
              <Bell className="h-4 w-4 text-primary animate-bounce" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center animate-pulse">
                {notificationCount}
              </span>
            </div>
          )}
        </div>

        {/* Contenido del dashboard */}
        <div className="p-4 sm:p-5 md:p-6 bg-gradient-to-br from-muted/30 to-background">
          {/* Header */}
          <div className="mb-4 sm:mb-5 md:mb-6">
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold mb-1 sm:mb-2">Dashboard</h2>
            <p className="text-xs sm:text-sm text-muted-foreground">Gestiona tus prestaciones y honorarios médicos</p>
          </div>

          {/* Cards de estadísticas */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3 md:gap-4 mb-4 sm:mb-5 md:mb-6">
            <Card className="border-2">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 sm:pb-2">
                <CardTitle className="text-[10px] sm:text-xs font-medium truncate">Total Facturado</CardTitle>
                <DollarSign className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground animate-pulse flex-shrink-0" />
              </CardHeader>
              <CardContent className="pt-2 sm:pt-3">
                <div className="text-sm sm:text-base md:text-xl font-bold transition-all duration-300 truncate">
                  ${animatedCount.total.toLocaleString("es-CL")}
                </div>
                <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1">Este mes</p>
                <div className="mt-1 sm:mt-2 h-0.5 sm:h-1 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-hero rounded-full animate-pulse" style={{ width: "100%" }} />
                </div>
              </CardContent>
            </Card>

            <Card className="border-2">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 sm:pb-2">
                <CardTitle className="text-[10px] sm:text-xs font-medium truncate">Pendiente</CardTitle>
                <Clock className="h-3 w-3 sm:h-4 sm:w-4 text-warning animate-spin flex-shrink-0" style={{ animationDuration: "3s" }} />
              </CardHeader>
              <CardContent className="pt-2 sm:pt-3">
                <div className="text-sm sm:text-base md:text-xl font-bold text-warning transition-all duration-300 truncate">
                  ${animatedCount.pendiente.toLocaleString("es-CL")}
                </div>
                <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1">12 prestaciones</p>
                <div className="mt-1 sm:mt-2 h-0.5 sm:h-1 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-warning rounded-full transition-all duration-500" 
                    style={{ width: `${(animatedCount.pendiente / previewData.totalFacturado) * 100}%` }} 
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="border-2">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 sm:pb-2">
                <CardTitle className="text-[10px] sm:text-xs font-medium truncate">Pagado</CardTitle>
                <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4 text-success animate-bounce flex-shrink-0" style={{ animationDuration: "2s" }} />
              </CardHeader>
              <CardContent className="pt-2 sm:pt-3">
                <div className="text-sm sm:text-base md:text-xl font-bold text-success transition-all duration-300 truncate">
                  ${animatedCount.pagado.toLocaleString("es-CL")}
                </div>
                <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1">28 prestaciones</p>
                <div className="mt-1 sm:mt-2 h-0.5 sm:h-1 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-success rounded-full transition-all duration-500" 
                    style={{ width: `${(animatedCount.pagado / previewData.totalFacturado) * 100}%` }} 
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Preview de tabla */}
          <Card className="border-2">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold">Prestaciones Recientes</CardTitle>
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary animate-bounce" style={{ animationDuration: "2s" }} />
                  <BarChart3 className="h-4 w-4 text-primary animate-pulse" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {displayedPrestaciones.map((prestacion, index) => (
                  <div
                    key={`${prestacion.fecha}-${index}`}
                    className={cn(
                      "flex items-center justify-between p-3 rounded-lg border bg-background/50 transition-all duration-500",
                      index === currentPrestacionIndex % displayedPrestaciones.length
                        ? "bg-primary/5 border-primary/30 shadow-md scale-[1.02]"
                        : "hover:bg-muted/50"
                    )}
                    style={{
                      animationDelay: `${index * 100}ms`,
                    }}
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className={cn(
                        "w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center transition-all duration-300",
                        index === currentPrestacionIndex % displayedPrestaciones.length && "bg-primary/20 scale-110"
                      )}>
                        <Building2 className={cn(
                          "h-5 w-5 text-primary transition-all",
                          index === currentPrestacionIndex % displayedPrestaciones.length && "animate-pulse"
                        )} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold text-sm truncate">{prestacion.tipo}</p>
                          <div className={cn(
                            "transition-all duration-300",
                            index === currentPrestacionIndex % displayedPrestaciones.length && "animate-pulse"
                          )}>
                            {getEstadoBadge(prestacion.estado)}
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{prestacion.institucion}</p>
                        <p className="text-xs text-muted-foreground mt-1">{prestacion.fecha}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={cn(
                        "font-bold text-sm transition-all duration-300",
                        index === currentPrestacionIndex % displayedPrestaciones.length && "text-primary scale-110"
                      )}>
                        ${prestacion.monto.toLocaleString("es-CL")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Mini gráfico preview animado */}
          <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
            <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden relative">
              <div 
                className="h-full bg-gradient-hero rounded-full transition-all duration-1000 ease-out relative"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute inset-0 bg-white/30 animate-pulse" />
              </div>
              {/* Barras pequeñas para simular gráfico */}
              <div className="absolute inset-0 flex items-end gap-1 px-1">
                {[...Array(12)].map((_, i) => (
                  <div
                    key={i}
                    className={cn(
                      "flex-1 bg-primary/20 rounded-t transition-all duration-500",
                      i < (progress / 100) * 12 && "bg-primary/40"
                    )}
                    style={{
                      height: `${30 + (i % 3) * 20}%`,
                      animationDelay: `${i * 50}ms`,
                    }}
                  />
                ))}
              </div>
            </div>
            <div className="flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-primary animate-bounce" />
              <span className="text-xs font-medium">Proyección mensual</span>
            </div>
          </div>

          {/* Indicador de actividad */}
          <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span>Sincronización activa</span>
            </div>
            <div className="flex items-center gap-1 ml-auto">
              <span className="text-primary font-medium">+3 nuevas hoy</span>
            </div>
          </div>
        </div>
      </div>

      {/* Efectos de brillo/glow */}
      <div className="absolute -inset-1 bg-gradient-hero opacity-20 blur-2xl -z-10 rounded-2xl" />
    </div>
  );
};

