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
import { Upload, FileSpreadsheet, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface ImportCSVDialogProps {
  onSuccess: () => void;
}

export const ImportCSVDialog = ({ onSuccess }: ImportCSVDialogProps) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const { toast } = useToast();

  const parseCSV = (text: string) => {
    const lines = text.split("\n").filter((line) => line.trim());
    const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
    
    const rows = [];
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(",");
      const row: any = {};
      
      headers.forEach((header, index) => {
        row[header] = values[index]?.trim();
      });
      
      rows.push(row);
    }
    
    return rows;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.type === "text/csv") {
      setFile(selectedFile);
    } else {
      toast({
        variant: "destructive",
        title: "Archivo inválido",
        description: "Por favor selecciona un archivo CSV.",
      });
    }
  };

  const handleImport = async () => {
    if (!file) return;

    setLoading(true);
    try {
      const text = await file.text();
      const rows = parseCSV(text);

      // Obtener usuario actual
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Usuario no autenticado");

      // Mapear y validar datos
      const prestaciones = rows.map((row) => ({
        user_id: user.id,
        fecha: row.fecha || row.date,
        institucion: row.institucion || row.institution,
        tipo_prestacion: row.tipo_prestacion || row.tipo || row.type,
        monto: parseFloat(row.monto || row.amount || "0"),
        estado: (row.estado || row.status || "pendiente").toLowerCase(),
        fecha_pago_estimada: row.fecha_pago_estimada || row.estimated_payment_date || null,
        notas: row.notas || row.notes || null,
      }));

      // Validar que tengan los campos requeridos
      const validPrestaciones = prestaciones.filter(
        (p) => p.fecha && p.institucion && p.tipo_prestacion && p.monto > 0
      );

      if (validPrestaciones.length === 0) {
        throw new Error("No se encontraron prestaciones válidas en el archivo.");
      }

      // Insertar en batch
      const { error } = await supabase.from("prestaciones").insert(validPrestaciones);

      if (error) throw error;

      toast({
        title: "¡Importación exitosa!",
        description: `Se importaron ${validPrestaciones.length} prestaciones.`,
      });

      setOpen(false);
      setFile(null);
      onSuccess();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error al importar",
        description: error.message || "No se pudo importar el archivo.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Upload className="h-4 w-4" />
          Importar CSV
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Importar Prestaciones desde CSV</DialogTitle>
          <DialogDescription>
            Sube un archivo CSV con tus prestaciones médicas
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Formato del CSV</AlertTitle>
            <AlertDescription className="text-sm mt-2">
              El archivo debe tener las siguientes columnas:
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li><strong>fecha</strong>: Formato YYYY-MM-DD</li>
                <li><strong>institucion</strong>: Nombre de la clínica</li>
                <li><strong>tipo_prestacion</strong>: Tipo de servicio</li>
                <li><strong>monto</strong>: Monto en CLP (número)</li>
                <li><strong>estado</strong>: pendiente, bonificada o pagada</li>
                <li>fecha_pago_estimada: (Opcional) YYYY-MM-DD</li>
                <li>notas: (Opcional) Texto libre</li>
              </ul>
            </AlertDescription>
          </Alert>

          <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
            <input
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="hidden"
              id="csv-upload"
            />
            <label htmlFor="csv-upload" className="cursor-pointer">
              <FileSpreadsheet className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              {file ? (
                <p className="text-sm font-medium">{file.name}</p>
              ) : (
                <>
                  <p className="text-sm font-medium mb-1">
                    Haz clic para seleccionar un archivo CSV
                  </p>
                  <p className="text-xs text-muted-foreground">
                    o arrastra y suelta aquí
                  </p>
                </>
              )}
            </label>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setOpen(false);
              setFile(null);
            }}
            disabled={loading}
          >
            Cancelar
          </Button>
          <Button onClick={handleImport} disabled={!file || loading}>
            {loading ? "Importando..." : "Importar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
