import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Building2, Plus, Trash2, Pencil, Save, X, AlertCircle } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";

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

interface Clinica {
  id?: string;
  nombre: string;
  formato_trabajo: string; // "honorarios", "contrato", "porcentaje", "mixto"
  porcentaje?: number;
  monto_fijo?: number;
  frecuencia_pago?: string; // "mensual", "quincenal", "semanal", "por_prestacion"
  fecha_inicio?: string;
  fecha_fin?: string;
  notas?: string;
  contacto_nombre?: string;
  contacto_email?: string;
  contacto_telefono?: string;
  desde_prestaciones?: boolean; // Flag para indicar si viene de prestaciones
}

interface ClinicasTabProps {
  prestaciones?: Prestacion[];
  onUpdateClinicas?: () => void;
}

export const ClinicasTab = ({ prestaciones = [], onUpdateClinicas }: ClinicasTabProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [clinicas, setClinicas] = useState<Clinica[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingClinica, setEditingClinica] = useState<Clinica | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Extraer instituciones únicas de las prestaciones
  const institucionesDePrestaciones = useMemo(() => {
    if (!prestaciones || prestaciones.length === 0) return [];
    const instituciones = [...new Set(prestaciones.map((p) => p.institucion))].sort();
    return instituciones;
  }, [prestaciones]);

  // Combinar clínicas guardadas con instituciones de prestaciones
  const todasLasClinicas = useMemo(() => {
    const clinicasGuardadas = clinicas.filter((c) => !c.desde_prestaciones);
    const clinicasDesdePrestaciones: Clinica[] = institucionesDePrestaciones
      .filter((inst) => !clinicasGuardadas.some((c) => c.nombre === inst))
      .map((inst) => ({
        nombre: inst,
        formato_trabajo: "honorarios",
        frecuencia_pago: "mensual",
        desde_prestaciones: true,
      }));

    return [...clinicasGuardadas, ...clinicasDesdePrestaciones];
  }, [clinicas, institucionesDePrestaciones]);

  useEffect(() => {
    if (user) {
      fetchClinicas();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchClinicas = async () => {
    try {
      if (!user) {
        setLoading(false);
        return;
      }
      // Cargar desde localStorage (en producción sería desde BD)
      const stored = localStorage.getItem(`clinicas_${user.id}`);
      if (stored) {
        setClinicas(JSON.parse(stored));
      }
    } catch (error) {
      console.error("Error loading clinicas:", error);
    } finally {
      setLoading(false);
    }
  };

  const saveClinicas = async (clinicasToSave: Clinica[]) => {
    try {
      localStorage.setItem(`clinicas_${user!.id}`, JSON.stringify(clinicasToSave));
      setClinicas(clinicasToSave);
      toast({
        title: "¡Clínicas guardadas!",
        description: "Los cambios se han guardado correctamente.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudieron guardar las clínicas.",
      });
    }
  };

  const handleAddOrUpdate = (clinica: Clinica) => {
    let updatedClinicas: Clinica[];
    
    if (editingClinica && editingClinica.id) {
      // Actualizar existente
      updatedClinicas = clinicas.map((c) =>
        c.id === editingClinica.id ? { ...clinica, id: editingClinica.id } : c
      );
    } else {
      // Agregar nueva
      const newClinica = {
        ...clinica,
        id: `clinica_${Date.now()}`,
      };
      updatedClinicas = [...clinicas, newClinica];
    }

    saveClinicas(updatedClinicas);
    setEditingClinica(null);
    setDialogOpen(false);
  };

  const handleDelete = (id: string) => {
    const updatedClinicas = clinicas.filter((c) => c.id !== id);
    saveClinicas(updatedClinicas);
  };

  const handleEdit = (clinica: Clinica) => {
    // Si es una clínica desde prestaciones, crear una nueva con datos básicos
    if (clinica.desde_prestaciones) {
      const nuevaClinica: Clinica = {
        nombre: clinica.nombre,
        formato_trabajo: "honorarios",
        frecuencia_pago: "mensual",
      };
      setEditingClinica(nuevaClinica);
    } else {
      setEditingClinica(clinica);
    }
    setDialogOpen(true);
  };

  const handleConvertirDesdePrestaciones = (clinica: Clinica) => {
    // Convertir una clínica desde prestaciones a una clínica guardada
    const nuevaClinica: Clinica = {
      ...clinica,
      id: `clinica_${Date.now()}`,
      desde_prestaciones: false,
    };
    const updatedClinicas = [...clinicas, nuevaClinica];
    saveClinicas(updatedClinicas);
    toast({
      title: "Clínica agregada",
      description: `${clinica.nombre} ha sido agregada a tus clínicas. Ahora puedes editar sus detalles.`,
    });
  };

  const getFormatoBadge = (formato: string) => {
    const variants: Record<string, any> = {
      honorarios: "default",
      contrato: "secondary",
      porcentaje: "outline",
      mixto: "default",
    };
    return (
      <Badge variant={variants[formato] || "default"}>
        {formato.charAt(0).toUpperCase() + formato.slice(1)}
      </Badge>
    );
  };

  // Verificar si hay instituciones en prestaciones sin clínica guardada
  const institucionesSinClinica = useMemo(() => {
    return institucionesDePrestaciones.filter(
      (inst) => !clinicas.some((c) => c.nombre === inst && !c.desde_prestaciones)
    );
  }, [institucionesDePrestaciones, clinicas]);

  if (loading) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
        <p>Cargando clínicas...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>No hay usuario autenticado</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Mis Clínicas</h2>
          <p className="text-muted-foreground">
            Gestiona las clínicas donde trabajas y sus formatos de pago
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingClinica(null)}>
              <Plus className="h-4 w-4 mr-2" />
              Agregar Clínica
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingClinica ? "Editar Clínica" : "Agregar Nueva Clínica"}
              </DialogTitle>
              <DialogDescription>
                Configura la información de la clínica y tu formato de trabajo
              </DialogDescription>
            </DialogHeader>
            <ClinicaForm
              clinica={editingClinica}
              onSave={handleAddOrUpdate}
              onCancel={() => {
                setDialogOpen(false);
                setEditingClinica(null);
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Alert si hay instituciones sin clínica configurada */}
      {institucionesSinClinica.length > 0 && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Tienes {institucionesSinClinica.length} {institucionesSinClinica.length === 1 ? "institución" : "instituciones"} en tus prestaciones que aún no están configuradas como clínica:{" "}
            <strong>{institucionesSinClinica.join(", ")}</strong>. 
            Configúralas para gestionar mejor tus formatos de trabajo.
          </AlertDescription>
        </Alert>
      )}

      {todasLasClinicas.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Building2 className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No hay clínicas registradas</h3>
            <p className="text-sm text-muted-foreground mb-4 text-center max-w-md">
              Agrega las clínicas donde trabajas para tener un mejor control de tus formatos de pago y condiciones laborales.
            </p>
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Agregar Primera Clínica
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Clínicas configuradas */}
          {clinicas.filter((c) => !c.desde_prestaciones).length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-4">Clínicas Configuradas</h3>
              <div className="grid gap-4 md:grid-cols-2">
                {clinicas.filter((c) => !c.desde_prestaciones).map((clinica) => (
                  <Card key={clinica.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="flex items-center gap-2">
                            <Building2 className="h-5 w-5" />
                            {clinica.nombre}
                          </CardTitle>
                          <CardDescription className="mt-2">
                            {getFormatoBadge(clinica.formato_trabajo)}
                          </CardDescription>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(clinica)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => clinica.id && handleDelete(clinica.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        {clinica.porcentaje && (
                          <div>
                            <p className="text-muted-foreground">Porcentaje</p>
                            <p className="font-semibold">{clinica.porcentaje}%</p>
                          </div>
                        )}
                        {clinica.monto_fijo && (
                          <div>
                            <p className="text-muted-foreground">Monto Fijo</p>
                            <p className="font-semibold">
                              ${Number(clinica.monto_fijo).toLocaleString("es-CL")}
                            </p>
                          </div>
                        )}
                        {clinica.frecuencia_pago && (
                          <div>
                            <p className="text-muted-foreground">Frecuencia</p>
                            <p className="font-semibold capitalize">{clinica.frecuencia_pago}</p>
                          </div>
                        )}
                        {clinica.fecha_inicio && (
                          <div>
                            <p className="text-muted-foreground">Desde</p>
                            <p className="font-semibold">
                              {new Date(clinica.fecha_inicio).toLocaleDateString("es-CL")}
                            </p>
                          </div>
                        )}
                      </div>
                      {clinica.notas && (
                        <div className="pt-2 border-t">
                          <p className="text-xs text-muted-foreground mb-1">Notas</p>
                          <p className="text-sm">{clinica.notas}</p>
                        </div>
                      )}
                      {clinica.contacto_nombre && (
                        <div className="pt-2 border-t">
                          <p className="text-xs text-muted-foreground mb-1">Contacto</p>
                          <p className="text-sm">{clinica.contacto_nombre}</p>
                          {clinica.contacto_email && (
                            <p className="text-xs text-muted-foreground">{clinica.contacto_email}</p>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Clínicas desde prestaciones (sin configurar) */}
          {todasLasClinicas.filter((c) => c.desde_prestaciones).length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-4">Clínicas en Prestaciones (Sin Configurar)</h3>
              <div className="grid gap-4 md:grid-cols-2">
                {todasLasClinicas.filter((c) => c.desde_prestaciones).map((clinica) => (
                  <Card key={clinica.nombre} className="border-dashed">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="flex items-center gap-2">
                            <Building2 className="h-5 w-5" />
                            {clinica.nombre}
                          </CardTitle>
                          <CardDescription className="mt-2">
                            <Badge variant="outline">Desde prestaciones</Badge>
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground mb-4">
                        Esta clínica aparece en tus prestaciones pero no está configurada. Configúrala para gestionar su formato de trabajo.
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleConvertirDesdePrestaciones(clinica)}
                        className="w-full"
                      >
                        <Pencil className="h-4 w-4 mr-2" />
                        Configurar Clínica
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

interface ClinicaFormProps {
  clinica: Clinica | null;
  onSave: (clinica: Clinica) => void;
  onCancel: () => void;
}

const ClinicaForm = ({ clinica, onSave, onCancel }: ClinicaFormProps) => {
  const [formData, setFormData] = useState<Clinica>({
    nombre: clinica?.nombre || "",
    formato_trabajo: clinica?.formato_trabajo || "honorarios",
    porcentaje: clinica?.porcentaje,
    monto_fijo: clinica?.monto_fijo,
    frecuencia_pago: clinica?.frecuencia_pago || "mensual",
    fecha_inicio: clinica?.fecha_inicio || new Date().toISOString().split("T")[0],
    fecha_fin: clinica?.fecha_fin,
    notas: clinica?.notas || "",
    contacto_nombre: clinica?.contacto_nombre || "",
    contacto_email: clinica?.contacto_email || "",
    contacto_telefono: clinica?.contacto_telefono || "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nombre.trim()) {
      return;
    }
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="space-y-4 py-4">
        <div className="space-y-2">
          <Label htmlFor="nombre">Nombre de la Clínica *</Label>
          <Input
            id="nombre"
            value={formData.nombre}
            onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
            placeholder="Ej: Clínica Las Condes"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="formato_trabajo">Formato de Trabajo *</Label>
            <Select
              value={formData.formato_trabajo}
              onValueChange={(value) => setFormData({ ...formData, formato_trabajo: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="honorarios">Honorarios</SelectItem>
                <SelectItem value="contrato">Contrato Fijo</SelectItem>
                <SelectItem value="porcentaje">Por Porcentaje</SelectItem>
                <SelectItem value="mixto">Mixto</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="frecuencia_pago">Frecuencia de Pago</Label>
            <Select
              value={formData.frecuencia_pago}
              onValueChange={(value) => setFormData({ ...formData, frecuencia_pago: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="mensual">Mensual</SelectItem>
                <SelectItem value="quincenal">Quincenal</SelectItem>
                <SelectItem value="semanal">Semanal</SelectItem>
                <SelectItem value="por_prestacion">Por Prestación</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {(formData.formato_trabajo === "porcentaje" || formData.formato_trabajo === "mixto") && (
          <div className="space-y-2">
            <Label htmlFor="porcentaje">Porcentaje (%)</Label>
            <Input
              id="porcentaje"
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={formData.porcentaje || ""}
              onChange={(e) =>
                setFormData({ ...formData, porcentaje: parseFloat(e.target.value) || undefined })
              }
              placeholder="Ej: 30"
            />
          </div>
        )}

        {(formData.formato_trabajo === "contrato" || formData.formato_trabajo === "mixto") && (
          <div className="space-y-2">
            <Label htmlFor="monto_fijo">Monto Fijo Mensual (CLP)</Label>
            <Input
              id="monto_fijo"
              type="number"
              min="0"
              value={formData.monto_fijo || ""}
              onChange={(e) =>
                setFormData({ ...formData, monto_fijo: parseFloat(e.target.value) || undefined })
              }
              placeholder="Ej: 5000000"
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="fecha_inicio">Fecha de Inicio</Label>
            <Input
              id="fecha_inicio"
              type="date"
              value={formData.fecha_inicio || ""}
              onChange={(e) => setFormData({ ...formData, fecha_inicio: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="fecha_fin">Fecha de Fin (Opcional)</Label>
            <Input
              id="fecha_fin"
              type="date"
              value={formData.fecha_fin || ""}
              onChange={(e) => setFormData({ ...formData, fecha_fin: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="contacto_nombre">Contacto (Nombre)</Label>
          <Input
            id="contacto_nombre"
            value={formData.contacto_nombre || ""}
            onChange={(e) => setFormData({ ...formData, contacto_nombre: e.target.value })}
            placeholder="Ej: Juan Pérez"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="contacto_email">Email de Contacto</Label>
            <Input
              id="contacto_email"
              type="email"
              value={formData.contacto_email || ""}
              onChange={(e) => setFormData({ ...formData, contacto_email: e.target.value })}
              placeholder="contacto@clinica.cl"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="contacto_telefono">Teléfono</Label>
            <Input
              id="contacto_telefono"
              value={formData.contacto_telefono || ""}
              onChange={(e) => setFormData({ ...formData, contacto_telefono: e.target.value })}
              placeholder="+56 9 1234 5678"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="notas">Notas Adicionales</Label>
          <Textarea
            id="notas"
            value={formData.notas || ""}
            onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
            placeholder="Información adicional sobre el formato de trabajo, condiciones especiales, etc."
            rows={3}
          />
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          <X className="h-4 w-4 mr-2" />
          Cancelar
        </Button>
        <Button type="submit">
          <Save className="h-4 w-4 mr-2" />
          {clinica ? "Guardar Cambios" : "Agregar Clínica"}
        </Button>
      </DialogFooter>
    </form>
  );
};
