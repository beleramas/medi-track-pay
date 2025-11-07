import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

const prestacionSchema = z.object({
  fecha: z.string().min(1, "Fecha requerida"),
  institucion: z.string().trim().min(2, "Institución requerida").max(200),
  tipo_prestacion: z.string().trim().min(2, "Tipo de prestación requerido").max(200),
  monto: z.number().positive("Monto debe ser positivo"),
  estado: z.enum(["pendiente", "bonificada", "pagada"]),
  fecha_pago_estimada: z.string().optional(),
  notas: z.string().max(1000).optional(),
});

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

interface EditPrestacionDialogProps {
  prestacion: Prestacion | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export const EditPrestacionDialog = ({ prestacion, open, onOpenChange, onSuccess }: EditPrestacionDialogProps) => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  // Formatear fecha para input type="date"
  const formatDateForInput = (dateString: string | null) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toISOString().split("T")[0];
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!prestacion) return;

    setLoading(true);

    const formData = new FormData(e.currentTarget);
    
    try {
      const data = {
        fecha: formData.get("fecha") as string,
        institucion: formData.get("institucion") as string,
        tipo_prestacion: formData.get("tipo_prestacion") as string,
        monto: parseFloat(formData.get("monto") as string),
        estado: formData.get("estado") as "pendiente" | "bonificada" | "pagada",
        fecha_pago_estimada: formData.get("fecha_pago_estimada") as string || null,
        notas: formData.get("notas") as string || null,
      };

      // Validar
      prestacionSchema.parse(data);

      // Actualizar en la base de datos
      const { error } = await supabase
        .from("prestaciones")
        .update({
          ...data,
          updated_at: new Date().toISOString(),
        })
        .eq("id", prestacion.id);

      if (error) throw error;

      toast({
        title: "¡Prestación actualizada!",
        description: "Los cambios se han guardado correctamente.",
      });

      onOpenChange(false);
      onSuccess();
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({
          variant: "destructive",
          title: "Error de validación",
          description: error.errors[0].message,
        });
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: "No se pudo actualizar la prestación.",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  if (!prestacion) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar Prestación</DialogTitle>
          <DialogDescription>
            Modifica los datos de tu prestación médica
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-fecha">Fecha *</Label>
                <Input
                  id="edit-fecha"
                  name="fecha"
                  type="date"
                  defaultValue={formatDateForInput(prestacion.fecha)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-institucion">Institución *</Label>
                <Input
                  id="edit-institucion"
                  name="institucion"
                  defaultValue={prestacion.institucion}
                  placeholder="Ej: Clínica Las Condes"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-tipo_prestacion">Tipo de Prestación *</Label>
                <Input
                  id="edit-tipo_prestacion"
                  name="tipo_prestacion"
                  defaultValue={prestacion.tipo_prestacion}
                  placeholder="Ej: Consulta, Cirugía"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-monto">Monto (CLP) *</Label>
                <Input
                  id="edit-monto"
                  name="monto"
                  type="number"
                  step="0.01"
                  defaultValue={prestacion.monto}
                  placeholder="50000"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-estado">Estado *</Label>
                <Select name="estado" defaultValue={prestacion.estado} required>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pendiente">Pendiente</SelectItem>
                    <SelectItem value="bonificada">Bonificada</SelectItem>
                    <SelectItem value="pagada">Pagada</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-fecha_pago_estimada">Fecha Pago Estimada</Label>
                <Input
                  id="edit-fecha_pago_estimada"
                  name="fecha_pago_estimada"
                  type="date"
                  defaultValue={formatDateForInput(prestacion.fecha_pago_estimada)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-notas">Notas</Label>
              <Textarea
                id="edit-notas"
                name="notas"
                defaultValue={prestacion.notas || ""}
                placeholder="Información adicional..."
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Guardando..." : "Guardar Cambios"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

