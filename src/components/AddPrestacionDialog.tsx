import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Plus } from "lucide-react";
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

interface AddPrestacionDialogProps {
  onSuccess: () => void;
}

export const AddPrestacionDialog = ({ onSuccess }: AddPrestacionDialogProps) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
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

      // Obtener usuario actual
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Usuario no autenticado");

      // Verificar y crear perfil si no existe
      const { data: existingProfile } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", user.id)
        .single();

      if (!existingProfile) {
        // Crear perfil si no existe
        const { error: profileError } = await supabase.from("profiles").insert({
          id: user.id,
          email: user.email || "",
          full_name: user.user_metadata?.full_name || "Usuario",
        });

        if (profileError) {
          throw new Error("No se pudo crear el perfil. Por favor, contacta al soporte.");
        }
      }

      // Insertar en la base de datos
      const { error } = await supabase.from("prestaciones").insert({
        ...data,
        user_id: user.id,
      });

      if (error) throw error;

      toast({
        title: "¡Prestación agregada!",
        description: "La prestación se ha guardado correctamente.",
      });

      setOpen(false);
      onSuccess();
      (e.target as HTMLFormElement).reset();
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
          description: "No se pudo guardar la prestación.",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4" />
          Nueva Prestación
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Agregar Nueva Prestación</DialogTitle>
          <DialogDescription>
            Completa los datos de tu prestación médica
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="fecha">Fecha *</Label>
                <Input
                  id="fecha"
                  name="fecha"
                  type="date"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="institucion">Institución *</Label>
                <Input
                  id="institucion"
                  name="institucion"
                  placeholder="Ej: Clínica Las Condes"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="tipo_prestacion">Tipo de Prestación *</Label>
                <Input
                  id="tipo_prestacion"
                  name="tipo_prestacion"
                  placeholder="Ej: Consulta, Cirugía"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="monto">Monto (CLP) *</Label>
                <Input
                  id="monto"
                  name="monto"
                  type="number"
                  step="0.01"
                  placeholder="50000"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="estado">Estado *</Label>
                <Select name="estado" defaultValue="pendiente" required>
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
                <Label htmlFor="fecha_pago_estimada">Fecha Pago Estimada</Label>
                <Input
                  id="fecha_pago_estimada"
                  name="fecha_pago_estimada"
                  type="date"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notas">Notas</Label>
              <Textarea
                id="notas"
                name="notas"
                placeholder="Información adicional..."
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Guardando..." : "Guardar Prestación"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
