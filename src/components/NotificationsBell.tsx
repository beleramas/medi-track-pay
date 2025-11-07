import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bell, AlertTriangle, Calendar, CheckCircle2, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface Prestacion {
  id: string;
  fecha: string;
  institucion: string;
  tipo_prestacion: string;
  monto: number;
  estado: string;
  fecha_pago_estimada: string | null;
}

interface NotificationsBellProps {
  prestaciones: Prestacion[];
  periodoFiltro?: string; // all, month, year
}

export const NotificationsBell = ({ prestaciones, periodoFiltro = "all" }: NotificationsBellProps) => {
  const alerts = useMemo(() => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const sieteDias = new Date(hoy);
    sieteDias.setDate(sieteDias.getDate() + 7);

    // Filtrar prestaciones por período si está aplicado
    let prestacionesFiltradas = prestaciones;
    if (periodoFiltro !== "all") {
      const now = new Date();
      if (periodoFiltro === "month") {
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        prestacionesFiltradas = prestaciones.filter((p) => new Date(p.fecha) >= startOfMonth);
      } else if (periodoFiltro === "year") {
        const startOfYear = new Date(now.getFullYear(), 0, 1);
        prestacionesFiltradas = prestaciones.filter((p) => new Date(p.fecha) >= startOfYear);
      }
    }

    const alertas: Array<{
      tipo: "pago_proximo" | "pago_vencido" | "prestacion_antigua";
      severidad: "error" | "warning" | "info";
      titulo: string;
      descripcion: string;
      prestacion: Prestacion;
      fecha?: Date;
    }> = [];

    prestacionesFiltradas.forEach((prestacion) => {
      // Solo considerar prestaciones no pagadas
      if (prestacion.estado === "pagada") return;

      // Alerta: Pago próximo (dentro de 7 días)
      if (prestacion.fecha_pago_estimada) {
        const fechaPago = new Date(prestacion.fecha_pago_estimada);
        fechaPago.setHours(0, 0, 0, 0);

        if (fechaPago >= hoy && fechaPago <= sieteDias) {
          alertas.push({
            tipo: "pago_proximo",
            severidad: "warning",
            titulo: "Pago próximo",
            descripcion: `${prestacion.institucion} - ${prestacion.tipo_prestacion}`,
            prestacion,
            fecha: fechaPago,
          });
        }

        // Alerta: Pago vencido
        if (fechaPago < hoy) {
          alertas.push({
            tipo: "pago_vencido",
            severidad: "error",
            titulo: "Pago vencido",
            descripcion: `${prestacion.institucion} - ${prestacion.tipo_prestacion}`,
            prestacion,
            fecha: fechaPago,
          });
        }
      }

      // Alerta: Prestación antigua (más de 60 días sin pagar)
      const fechaPrestacion = new Date(prestacion.fecha);
      fechaPrestacion.setHours(0, 0, 0, 0);
      const diasDiferencia = Math.floor((hoy.getTime() - fechaPrestacion.getTime()) / (1000 * 60 * 60 * 24));

      if (diasDiferencia > 60 && prestacion.estado === "pendiente") {
        alertas.push({
          tipo: "prestacion_antigua",
          severidad: "info",
          titulo: "Prestación pendiente",
          descripcion: `${prestacion.institucion} - ${diasDiferencia} días`,
          prestacion,
        });
      }
    });

    // Ordenar alertas por severidad y fecha
    return alertas.sort((a, b) => {
      const severidadOrder = { error: 0, warning: 1, info: 2 };
      const severidadDiff = severidadOrder[a.severidad] - severidadOrder[b.severidad];
      if (severidadDiff !== 0) return severidadDiff;

      if (a.fecha && b.fecha) {
        return a.fecha.getTime() - b.fecha.getTime();
      }
      return 0;
    });
  }, [prestaciones, periodoFiltro]);

  const alertasPorSeveridad = {
    error: alerts.filter((a) => a.severidad === "error"),
    warning: alerts.filter((a) => a.severidad === "warning"),
    info: alerts.filter((a) => a.severidad === "info"),
  };

  const totalAlerts = alerts.length;

  const getIcon = (severidad: string) => {
    switch (severidad) {
      case "error":
        return <AlertTriangle className="h-4 w-4 text-destructive" />;
      case "warning":
        return <Calendar className="h-4 w-4 text-amber-600" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getBadgeColor = (severidad: string) => {
    switch (severidad) {
      case "error":
        return "destructive";
      case "warning":
        return "default";
      default:
        return "secondary";
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {totalAlerts > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
            >
              {totalAlerts > 9 ? "9+" : totalAlerts}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-0">
        <div className="px-4 py-3 border-b">
          <div className="flex items-center justify-between">
            <div>
              <DropdownMenuLabel className="p-0 font-semibold">Notificaciones</DropdownMenuLabel>
              <p className="text-xs text-muted-foreground mt-1">
                {totalAlerts === 0
                  ? "No hay notificaciones"
                  : `${totalAlerts} ${totalAlerts === 1 ? "notificación" : "notificaciones"}`}
              </p>
            </div>
            {totalAlerts > 0 && (
              <Badge variant="secondary">{totalAlerts}</Badge>
            )}
          </div>
        </div>
        
        <ScrollArea className="h-[400px]">
          {totalAlerts === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
              <CheckCircle2 className="h-12 w-12 text-muted-foreground mb-3" />
              <p className="text-sm font-medium">Todo está al día</p>
              <p className="text-xs text-muted-foreground mt-1">
                No tienes notificaciones pendientes
              </p>
            </div>
          ) : (
            <div className="divide-y">
              {/* Alertas de error (vencidas) */}
              {alertasPorSeveridad.error.length > 0 && (
                <div className="p-2">
                  {alertasPorSeveridad.error.map((alerta, idx) => (
                    <div
                      key={`${alerta.prestacion.id}-error-${idx}`}
                      className={cn(
                        "flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer",
                        "border-l-4 border-destructive"
                      )}
                    >
                      {getIcon(alerta.severidad)}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <p className="text-sm font-medium">{alerta.titulo}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {alerta.descripcion}
                            </p>
                            {alerta.fecha && (
                              <p className="text-xs text-muted-foreground mt-1">
                                Vencido: {alerta.fecha.toLocaleDateString("es-CL")}
                              </p>
                            )}
                          </div>
                          <Badge variant={getBadgeColor(alerta.severidad)} className="shrink-0">
                            ${Number(alerta.prestacion.monto).toLocaleString("es-CL")}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Alertas de warning (próximas) */}
              {alertasPorSeveridad.warning.length > 0 && (
                <div className="p-2">
                  {alertasPorSeveridad.warning.map((alerta, idx) => (
                    <div
                      key={`${alerta.prestacion.id}-warning-${idx}`}
                      className={cn(
                        "flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer",
                        "border-l-4 border-amber-500"
                      )}
                    >
                      {getIcon(alerta.severidad)}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <p className="text-sm font-medium">{alerta.titulo}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {alerta.descripcion}
                            </p>
                            {alerta.fecha && (
                              <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                                Vence: {alerta.fecha.toLocaleDateString("es-CL")}
                              </p>
                            )}
                          </div>
                          <Badge variant={getBadgeColor(alerta.severidad)} className="shrink-0">
                            ${Number(alerta.prestacion.monto).toLocaleString("es-CL")}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Alertas de info (antiguas) */}
              {alertasPorSeveridad.info.length > 0 && (
                <div className="p-2">
                  {alertasPorSeveridad.info.map((alerta, idx) => (
                    <div
                      key={`${alerta.prestacion.id}-info-${idx}`}
                      className={cn(
                        "flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer",
                        "border-l-4 border-blue-500"
                      )}
                    >
                      {getIcon(alerta.severidad)}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <p className="text-sm font-medium">{alerta.titulo}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {alerta.descripcion}
                            </p>
                          </div>
                          <Badge variant={getBadgeColor(alerta.severidad)} className="shrink-0">
                            ${Number(alerta.prestacion.monto).toLocaleString("es-CL")}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </ScrollArea>

        {totalAlerts > 0 && (
          <div className="px-4 py-3 border-t">
            <Button variant="ghost" className="w-full text-xs" asChild>
              <a href="#prestaciones">Ver todas las prestaciones</a>
            </Button>
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
