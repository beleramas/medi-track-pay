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
import { Database, Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

export const GenerateTestDataDialog = ({ onSuccess }: { onSuccess: () => void }) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const instituciones = [
    "Clínica Las Condes",
    "Clínica Alemana",
    "Hospital Clínico UC",
    "Clínica Santa María",
    "Hospital del Trabajador",
    "Clínica Dávila",
    "Hospital Militar",
    "Clínica Bicentenario",
  ];

  const tiposPrestacion = [
    "Consulta Médica",
    "Cirugía",
    "Anestesiología",
    "Laboratorio",
    "Imagenología",
    "Procedimiento Ambulatorio",
    "Emergencia",
    "Hospitalización",
  ];

  const generarFechaAleatoria = (diasAtras: number, diasAdelante: number = 0) => {
    const hoy = new Date();
    const dias = Math.floor(Math.random() * (diasAtras + diasAdelante + 1)) - diasAtras;
    const fecha = new Date(hoy);
    fecha.setDate(fecha.getDate() + dias);
    return fecha.toISOString().split("T")[0];
  };

  const generarFechaPago = (fechaPrestacion: string) => {
    const fecha = new Date(fechaPrestacion);
    // Agregar entre 15 y 90 días para la fecha de pago
    const dias = 15 + Math.floor(Math.random() * 75);
    fecha.setDate(fecha.getDate() + dias);
    return fecha.toISOString().split("T")[0];
  };

  const handleGenerate = async () => {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Debes estar autenticado para generar datos de prueba.",
      });
      return;
    }

    setLoading(true);
    try {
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
          console.error("Error creating profile:", profileError);
          // Continuar de todas formas, el trigger debería manejarlo
        }
      }
      // Generar entre 20 y 30 prestaciones
      const cantidad = 25;
      const prestaciones = [];

      for (let i = 0; i < cantidad; i++) {
        const fecha = generarFechaAleatoria(180, 0); // Últimos 6 meses
        const estadoAleatorio = Math.random();
        let estado: string;
        let fechaPagoEstimada: string | null = null;

        if (estadoAleatorio < 0.4) {
          estado = "pendiente";
          fechaPagoEstimada = generarFechaPago(fecha);
        } else if (estadoAleatorio < 0.7) {
          estado = "bonificada";
        } else {
          estado = "pagada";
        }

        const monto = Math.floor(Math.random() * 500000) + 10000; // Entre 10,000 y 510,000 CLP

        prestaciones.push({
          user_id: user.id,
          fecha,
          institucion: instituciones[Math.floor(Math.random() * instituciones.length)],
          tipo_prestacion: tiposPrestacion[Math.floor(Math.random() * tiposPrestacion.length)],
          monto,
          estado,
          fecha_pago_estimada: fechaPagoEstimada,
          notas: Math.random() > 0.7 ? `Nota adicional ${i + 1}` : null,
        });
      }

      // Insertar todas las prestaciones
      const { error } = await supabase.from("prestaciones").insert(prestaciones);

      if (error) throw error;

      toast({
        title: "¡Datos de prueba generados!",
        description: `Se crearon ${cantidad} prestaciones de prueba.`,
      });

      setOpen(false);
      onSuccess();
    } catch (error: any) {
      console.error("Error generating test data:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "No se pudieron generar los datos de prueba.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Database className="h-4 w-4 mr-2" />
          Generar Datos de Prueba
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Generar Datos de Prueba</DialogTitle>
          <DialogDescription>
            Esto creará prestaciones de prueba con datos variados para que puedas probar todas las funcionalidades del dashboard.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <p className="text-sm text-muted-foreground mb-4">
            Se generarán aproximadamente 25 prestaciones con:
          </p>
          <ul className="list-disc list-inside space-y-2 text-sm text-muted-foreground">
            <li>Diferentes estados (pendiente, bonificada, pagada)</li>
            <li>Múltiples clínicas e instituciones</li>
            <li>Diversos tipos de prestaciones</li>
            <li>Fechas de los últimos 6 meses</li>
            <li>Fechas de pago estimadas para prestaciones pendientes</li>
          </ul>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>
            Cancelar
          </Button>
          <Button onClick={handleGenerate} disabled={loading}>
            <Download className="h-4 w-4 mr-2" />
            {loading ? "Generando..." : "Generar Datos"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

