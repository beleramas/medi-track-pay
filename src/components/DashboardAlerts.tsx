import { useMemo } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bell, AlertTriangle, Calendar, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

interface Prestacion {
  id: string;
  fecha: string;
  institucion: string;
  tipo_prestacion: string;
  monto: number;
  estado: string;
  fecha_pago_estimada: string | null;
}

interface DashboardAlertsProps {
  prestaciones: Prestacion[];
}

export const DashboardAlerts = ({ prestaciones }: DashboardAlertsProps) => {
  const alerts = useMemo(() => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const sieteDias = new Date(hoy);
    sieteDias.setDate(sieteDias.getDate() + 7);
    const treintaDias = new Date(hoy);
    treintaDias.setDate(treintaDias.getDate() + 30);

    const alertas: Array<{
      tipo: "pago_proximo" | "pago_vencido" | "prestacion_antigua";
      severidad: "info" | "warning" | "error";
      titulo: string;
      descripcion: string;
      prestacion: Prestacion;
      fecha?: Date;
    }> = [];

    prestaciones.forEach((prestacion) => {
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
            descripcion: `Se espera el pago de ${prestacion.institucion} el ${fechaPago.toLocaleDateString("es-CL")}`,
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
            descripcion: `El pago de ${prestacion.institucion} estaba programado para el ${fechaPago.toLocaleDateString("es-CL")}`,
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
          titulo: "Prestación pendiente por mucho tiempo",
          descripcion: `La prestación de ${prestacion.institucion} tiene ${diasDiferencia} días pendiente`,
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
  }, [prestaciones]);

  if (alerts.length === 0) {
    return null;
  }

  const alertasPorSeveridad = {
    error: alerts.filter((a) => a.severidad === "error"),
    warning: alerts.filter((a) => a.severidad === "warning"),
    info: alerts.filter((a) => a.severidad === "info"),
  };

  return (
    <Card className="border-amber-200 bg-gradient-to-br from-amber-50/50 to-background dark:from-amber-950/10">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          <CardTitle>Alertas y Notificaciones</CardTitle>
          <Badge variant="secondary" className="ml-auto">
            {alerts.length}
          </Badge>
        </div>
        <CardDescription>
          Revisa las prestaciones que requieren tu atención
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {alertasPorSeveridad.error.length > 0 && (
          <div className="space-y-2">
            {alertasPorSeveridad.error.map((alerta, idx) => (
              <Alert key={`${alerta.prestacion.id}-${idx}`} variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>{alerta.titulo}</AlertTitle>
                <AlertDescription className="flex items-center justify-between">
                  <span>{alerta.descripcion}</span>
                  <Badge variant="destructive" className="ml-2">
                    ${Number(alerta.prestacion.monto).toLocaleString("es-CL")}
                  </Badge>
                </AlertDescription>
              </Alert>
            ))}
          </div>
        )}

        {alertasPorSeveridad.warning.length > 0 && (
          <div className="space-y-2">
            {alertasPorSeveridad.warning.map((alerta, idx) => (
              <Alert key={`${alerta.prestacion.id}-${idx}`} className="border-amber-500 bg-amber-50 dark:bg-amber-950/20">
                <Calendar className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                <AlertTitle className="text-amber-900 dark:text-amber-100">{alerta.titulo}</AlertTitle>
                <AlertDescription className="flex items-center justify-between text-amber-800 dark:text-amber-200">
                  <span>{alerta.descripcion}</span>
                  <Badge variant="outline" className="ml-2 border-amber-600 text-amber-700 dark:text-amber-300">
                    ${Number(alerta.prestacion.monto).toLocaleString("es-CL")}
                  </Badge>
                </AlertDescription>
              </Alert>
            ))}
          </div>
        )}

        {alertasPorSeveridad.info.length > 0 && (
          <div className="space-y-2">
            {alertasPorSeveridad.info.map((alerta, idx) => (
              <Alert key={`${alerta.prestacion.id}-${idx}`}>
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>{alerta.titulo}</AlertTitle>
                <AlertDescription className="flex items-center justify-between">
                  <span>{alerta.descripcion}</span>
                  <Badge variant="secondary" className="ml-2">
                    ${Number(alerta.prestacion.monto).toLocaleString("es-CL")}
                  </Badge>
                </AlertDescription>
              </Alert>
            ))}
          </div>
        )}

        <div className="pt-2 border-t">
          <Button variant="outline" size="sm" className="w-full" asChild>
            <Link to="#prestaciones">
              Ver todas las prestaciones
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

