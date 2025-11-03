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

interface Prestacion {
  id: string;
  fecha: string;
  institucion: string;
  tipo_prestacion: string;
  monto: number;
  estado: string;
  fecha_pago_estimada: string | null;
}

interface PrestacionesTableProps {
  prestaciones: Prestacion[];
  onUpdate: () => void;
}

export const PrestacionesTable = ({ prestaciones, onUpdate }: PrestacionesTableProps) => {
  const [deleteId, setDeleteId] = useState<string | null>(null);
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
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fecha</TableHead>
              <TableHead>Institución</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead className="text-right">Monto</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Pago Estimado</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {prestaciones.map((prestacion) => (
              <TableRow key={prestacion.id}>
                <TableCell>
                  {new Date(prestacion.fecha).toLocaleDateString("es-CL")}
                </TableCell>
                <TableCell className="font-medium">{prestacion.institucion}</TableCell>
                <TableCell>{prestacion.tipo_prestacion}</TableCell>
                <TableCell className="text-right font-semibold">
                  ${Number(prestacion.monto).toLocaleString("es-CL")}
                </TableCell>
                <TableCell>{getEstadoBadge(prestacion.estado)}</TableCell>
                <TableCell>
                  {prestacion.fecha_pago_estimada
                    ? new Date(prestacion.fecha_pago_estimada).toLocaleDateString("es-CL")
                    : "-"}
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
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
            ))}
          </TableBody>
        </Table>
      </div>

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
