import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Calendar, Building2, DollarSign, FileText, Clock, CheckCircle, XCircle } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale/es";

interface Prestacion {
  id: string;
  fecha: string;
  institucion: string;
  tipo_prestacion: string;
  monto: number;
  estado: string;
  fecha_pago_estimada: string | null;
  notas?: string | null;
}

interface PrestacionDetailDialogProps {
  prestacion: Prestacion | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const PrestacionDetailDialog = ({
  prestacion,
  open,
  onOpenChange,
}: PrestacionDetailDialogProps) => {
  if (!prestacion) return null;

  const getEstadoBadge = (estado: string) => {
    const variants: Record<string, any> = {
      pendiente: "warning",
      bonificada: "secondary",
      pagada: "success",
    };
    return (
      <Badge variant={variants[estado] || "default"}>
        {estado.charAt(0).toUpperCase() + estado.slice(1)}
      </Badge>
    );
  };

  const getEstadoIcon = (estado: string) => {
    switch (estado) {
      case "pagada":
        return <CheckCircle className="h-5 w-5 text-success" />;
      case "pendiente":
        return <Clock className="h-5 w-5 text-warning" />;
      case "bonificada":
        return <XCircle className="h-5 w-5 text-muted-foreground" />;
      default:
        return <Clock className="h-5 w-5" />;
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "EEEE, d 'de' MMMM 'de' yyyy", { locale: es });
    } catch {
      return new Date(dateString).toLocaleDateString("es-CL");
    }
  };

  const formatDateShort = (dateString: string) => {
    try {
      return format(new Date(dateString), "d MMM yyyy", { locale: es });
    } catch {
      return new Date(dateString).toLocaleDateString("es-CL");
    }
  };

  const isPagoVencido = () => {
    if (!prestacion.fecha_pago_estimada || prestacion.estado === "pagada") return false;
    const fechaPago = new Date(prestacion.fecha_pago_estimada);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    fechaPago.setHours(0, 0, 0, 0);
    return fechaPago < hoy;
  };

  const diasHastaPago = () => {
    if (!prestacion.fecha_pago_estimada || prestacion.estado === "pagada") return null;
    const fechaPago = new Date(prestacion.fecha_pago_estimada);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    fechaPago.setHours(0, 0, 0, 0);
    const diff = Math.ceil((fechaPago.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <DialogTitle className="text-2xl mb-2">{prestacion.tipo_prestacion}</DialogTitle>
              <DialogDescription className="text-base">
                Detalle completo de la prestación
              </DialogDescription>
            </div>
            <div className="flex items-center gap-2">
              {getEstadoIcon(prestacion.estado)}
              {getEstadoBadge(prestacion.estado)}
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Información Principal */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Fecha de Prestación</p>
                  <p className="text-base font-semibold">{formatDate(prestacion.fecha)}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {formatDateShort(prestacion.fecha)}
                  </p>
                </div>
              </div>

              <Separator />

              <div className="flex items-start gap-3">
                <Building2 className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Institución</p>
                  <p className="text-base font-semibold">{prestacion.institucion}</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <DollarSign className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Monto</p>
                  <p className="text-2xl font-bold text-primary">
                    ${Number(prestacion.monto).toLocaleString("es-CL")}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">Pesos chilenos (CLP)</p>
                </div>
              </div>

              <Separator />

              {prestacion.fecha_pago_estimada && (
                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Fecha de Pago Estimada
                    </p>
                    <p className="text-base font-semibold">
                      {formatDate(prestacion.fecha_pago_estimada)}
                    </p>
                    {diasHastaPago() !== null && (
                      <p
                        className={`text-xs mt-1 ${
                          isPagoVencido()
                            ? "text-destructive font-semibold"
                            : diasHastaPago()! <= 7
                              ? "text-warning font-semibold"
                              : "text-muted-foreground"
                        }`}
                      >
                        {isPagoVencido()
                          ? `Vencido hace ${Math.abs(diasHastaPago()!)} días`
                          : diasHastaPago()! <= 7
                            ? `Vence en ${diasHastaPago()} días`
                            : `En ${diasHastaPago()} días`}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Estado y Timeline */}
          <div className="bg-muted/50 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Estado Actual</p>
                <div className="flex items-center gap-2 mt-1">
                  {getEstadoIcon(prestacion.estado)}
                  <span className="font-semibold capitalize">{prestacion.estado}</span>
                </div>
              </div>
              {prestacion.estado === "pendiente" && prestacion.fecha_pago_estimada && (
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Próximo pago</p>
                  <p className="text-sm font-semibold">
                    {formatDateShort(prestacion.fecha_pago_estimada)}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Notas */}
          {prestacion.notas && (
            <>
              <Separator />
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-muted-foreground" />
                  <p className="text-sm font-medium text-muted-foreground">Notas</p>
                </div>
                <div className="bg-muted/50 rounded-lg p-4">
                  <p className="text-sm whitespace-pre-wrap">{prestacion.notas}</p>
                </div>
              </div>
            </>
          )}

          {/* Información Adicional */}
          <Separator />
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">ID de Prestación</p>
              <p className="font-mono text-xs mt-1 break-all">{prestacion.id}</p>
            </div>
            <div className="text-right">
              <p className="text-muted-foreground">Tipo de Prestación</p>
              <p className="font-semibold mt-1">{prestacion.tipo_prestacion}</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
