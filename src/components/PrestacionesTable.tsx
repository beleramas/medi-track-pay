import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { EditPrestacionDialog } from "@/components/EditPrestacionDialog";
import { ChevronDown, ChevronRight, Calendar, Building2, DollarSign, FileText, Clock, CheckCircle, XCircle } from "lucide-react";
import { Separator } from "@/components/ui/separator";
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

interface PrestacionesTableProps {
  prestaciones: Prestacion[];
  onUpdate: () => void;
}

export const PrestacionesTable = ({ prestaciones, onUpdate }: PrestacionesTableProps) => {
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editingPrestacion, setEditingPrestacion] = useState<Prestacion | null>(null);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const { toast } = useToast();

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

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase.from("prestaciones").delete().eq("id", id);

      if (error) throw error;

      toast({
        title: "Prestación eliminada",
        description: "La prestación se ha eliminado correctamente.",
      });

      onUpdate();
      setDeleteId(null);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudo eliminar la prestación.",
      });
    }
  };

  if (prestaciones.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No hay prestaciones registradas. Agrega tu primera prestación para comenzar.
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto -mx-3 sm:mx-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[30px] sm:w-[40px]"></TableHead>
              <TableHead className="min-w-[90px]">Fecha</TableHead>
              <TableHead className="min-w-[120px] hidden sm:table-cell">Institución</TableHead>
              <TableHead className="min-w-[100px] hidden md:table-cell">Tipo</TableHead>
              <TableHead className="text-right min-w-[100px]">Monto</TableHead>
              <TableHead className="min-w-[90px]">Estado</TableHead>
              <TableHead className="min-w-[110px] hidden lg:table-cell">Pago Estimado</TableHead>
              <TableHead className="w-[40px] sm:w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {prestaciones.map((prestacion) => {
              const isExpanded = expandedRow === prestacion.id;
              
              const formatDate = (dateString: string) => {
                try {
                  return format(new Date(dateString), "EEEE, d 'de' MMMM 'de' yyyy", { locale: es });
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
                <>
                  <TableRow 
                    key={prestacion.id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => setExpandedRow(isExpanded ? null : prestacion.id)}
                  >
                    <TableCell className="w-[30px] sm:w-[40px]">
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </TableCell>
                    <TableCell className="text-xs sm:text-sm">
                      {new Date(prestacion.fecha).toLocaleDateString("es-CL")}
                    </TableCell>
                    <TableCell className="font-medium text-xs sm:text-sm hidden sm:table-cell truncate max-w-[150px]">
                      {prestacion.institucion}
                    </TableCell>
                    <TableCell className="text-xs sm:text-sm hidden md:table-cell truncate max-w-[120px]">
                      {prestacion.tipo_prestacion}
                    </TableCell>
                    <TableCell className="text-right font-semibold text-xs sm:text-sm">
                      ${Number(prestacion.monto).toLocaleString("es-CL")}
                    </TableCell>
                    <TableCell>
                      <div className="scale-90 sm:scale-100 origin-left">
                        {getEstadoBadge(prestacion.estado)}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs sm:text-sm hidden lg:table-cell">
                      {prestacion.fecha_pago_estimada
                        ? new Date(prestacion.fecha_pago_estimada).toLocaleDateString("es-CL")
                        : "-"}
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setExpandedRow(isExpanded ? null : prestacion.id)}>
                            {isExpanded ? "Ocultar Detalle" : "Ver Detalle"}
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setEditingPrestacion(prestacion)}>
                            <Pencil className="h-4 w-4 mr-2" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => setDeleteId(prestacion.id)}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Eliminar
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                  
                  {isExpanded && (
                    <TableRow>
                      <TableCell colSpan={8} className="bg-muted/30 p-0">
                        <div className="p-6 space-y-6">
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold">{prestacion.tipo_prestacion}</h3>
                            {getEstadoBadge(prestacion.estado)}
                          </div>

                          <div className="grid gap-6 md:grid-cols-2">
                            <div className="space-y-4">
                              <div className="flex items-start gap-3">
                                <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                                <div>
                                  <p className="text-sm font-medium text-muted-foreground">Fecha de Prestación</p>
                                  <p className="text-base font-semibold">{formatDate(prestacion.fecha)}</p>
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

                            <div className="space-y-4">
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

                          {prestacion.notas && (
                            <>
                              <Separator />
                              <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <FileText className="h-5 w-5 text-muted-foreground" />
                                  <p className="text-sm font-medium text-muted-foreground">Notas</p>
                                </div>
                                <div className="bg-background rounded-lg p-4 border">
                                  <p className="text-sm whitespace-pre-wrap">{prestacion.notas}</p>
                                </div>
                              </div>
                            </>
                          )}

                          <Separator />

                          <div className="flex items-center justify-between text-sm">
                            <div>
                              <p className="text-muted-foreground">ID de Prestación</p>
                              <p className="font-mono text-xs mt-1 break-all">{prestacion.id}</p>
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingPrestacion(prestacion);
                              }}
                            >
                              <Pencil className="h-4 w-4 mr-2" />
                              Editar Prestación
                            </Button>
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <EditPrestacionDialog
        prestacion={editingPrestacion}
        open={!!editingPrestacion}
        onOpenChange={(open) => !open && setEditingPrestacion(null)}
        onSuccess={onUpdate}
      />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. La prestación será eliminada permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && handleDelete(deleteId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
