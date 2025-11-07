import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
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
import { Calendar as CalendarIcon, Plus, Trash2, Pencil, Clock, MapPin, User, X } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { format, addDays, subDays } from "date-fns";
import { es } from "date-fns/locale/es";
import { cn } from "@/lib/utils";

interface EventoAgenda {
  id: string;
  titulo: string;
  fecha: string; // YYYY-MM-DD
  hora_inicio: string; // HH:MM
  hora_fin?: string; // HH:MM
  descripcion?: string;
  ubicacion?: string;
  paciente?: string;
  tipo?: string; // "consulta", "cirugia", "visita", "otro"
  notas?: string;
}

export const CalendarioTab = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [eventos, setEventos] = useState<EventoAgenda[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [editingEvento, setEditingEvento] = useState<EventoAgenda | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    if (user) {
      fetchEventos();
    }
  }, [user]);

  const generarEventosPrueba = (): EventoAgenda[] => {
    const hoy = new Date();
    const eventos: EventoAgenda[] = [
      // Eventos pasados
      {
        id: "evento_1",
        titulo: "Consulta General - Dr. Pérez",
        fecha: format(subDays(hoy, 3), "yyyy-MM-dd"),
        hora_inicio: "09:00",
        hora_fin: "10:00",
        tipo: "consulta",
        paciente: "Juan Pérez",
        ubicacion: "Clínica Las Condes, Consultorio 301",
        descripcion: "Consulta de seguimiento post-operatorio",
        notas: "Paciente requiere receta médica",
      },
      {
        id: "evento_2",
        titulo: "Cirugía Menor - Hernia",
        fecha: format(subDays(hoy, 2), "yyyy-MM-dd"),
        hora_inicio: "14:00",
        hora_fin: "16:30",
        tipo: "cirugia",
        paciente: "María González",
        ubicacion: "Clínica Alemana, Pabellón 2",
        descripcion: "Reparación de hernia inguinal",
        notas: "Requiere ayuno de 12 horas previas",
      },
      {
        id: "evento_3",
        titulo: "Visita Domiciliaria",
        fecha: format(subDays(hoy, 1), "yyyy-MM-dd"),
        hora_inicio: "11:00",
        hora_fin: "12:00",
        tipo: "visita",
        paciente: "Carlos Rodríguez",
        ubicacion: "Domicilio: Av. Providencia 1234",
        descripcion: "Control post-hospitalización",
        notas: "Llevar material de curación",
      },
      // Eventos hoy
      {
        id: "evento_4",
        titulo: "Consulta de Especialidad",
        fecha: format(hoy, "yyyy-MM-dd"),
        hora_inicio: "10:00",
        hora_fin: "11:00",
        tipo: "consulta",
        paciente: "Ana Martínez",
        ubicacion: "Clínica Las Condes, Consultorio 205",
        descripcion: "Evaluación de síntomas persistentes",
      },
      {
        id: "evento_5",
        titulo: "Revisión de Laboratorios",
        fecha: format(hoy, "yyyy-MM-dd"),
        hora_inicio: "15:00",
        hora_fin: "15:30",
        tipo: "consulta",
        paciente: "Roberto Silva",
        ubicacion: "Clínica Las Condes, Consultorio 301",
        descripcion: "Revisión de exámenes de sangre",
        notas: "Traer resultados de laboratorio",
      },
      // Eventos futuros
      {
        id: "evento_6",
        titulo: "Cirugía Programada - Vesícula",
        fecha: format(addDays(hoy, 2), "yyyy-MM-dd"),
        hora_inicio: "08:00",
        hora_fin: "12:00",
        tipo: "cirugia",
        paciente: "Laura Fernández",
        ubicacion: "Clínica Alemana, Pabellón 1",
        descripcion: "Colecistectomía laparoscópica",
        notas: "Confirmar ayuno con paciente 24h antes",
      },
      {
        id: "evento_7",
        titulo: "Consulta de Control",
        fecha: format(addDays(hoy, 3), "yyyy-MM-dd"),
        hora_inicio: "09:30",
        hora_fin: "10:30",
        tipo: "consulta",
        paciente: "Pedro Sánchez",
        ubicacion: "Clínica Las Condes, Consultorio 301",
        descripcion: "Control post-cirugía",
      },
      {
        id: "evento_8",
        titulo: "Consulta General",
        fecha: format(addDays(hoy, 3), "yyyy-MM-dd"),
        hora_inicio: "14:00",
        hora_fin: "15:00",
        tipo: "consulta",
        paciente: "Carmen López",
        ubicacion: "Clínica Las Condes, Consultorio 205",
        descripcion: "Consulta inicial",
      },
      {
        id: "evento_9",
        titulo: "Visita a Paciente Crónico",
        fecha: format(addDays(hoy, 5), "yyyy-MM-dd"),
        hora_inicio: "10:00",
        hora_fin: "11:30",
        tipo: "visita",
        paciente: "Elena Torres",
        ubicacion: "Domicilio: Calle Los Alamos 567",
        descripcion: "Control mensual de paciente crónico",
        notas: "Verificar medicamentos y estado general",
      },
      {
        id: "evento_10",
        titulo: "Reunión de Staff Médico",
        fecha: format(addDays(hoy, 7), "yyyy-MM-dd"),
        hora_inicio: "16:00",
        hora_fin: "17:30",
        tipo: "otro",
        ubicacion: "Clínica Las Condes, Sala de Reuniones",
        descripcion: "Reunión mensual de equipo médico",
        notas: "Revisar casos complejos del mes",
      },
      {
        id: "evento_11",
        titulo: "Consulta de Emergencia",
        fecha: format(addDays(hoy, 1), "yyyy-MM-dd"),
        hora_inicio: "16:00",
        hora_fin: "17:00",
        tipo: "consulta",
        paciente: "Diego Ramírez",
        ubicacion: "Clínica Las Condes, Consultorio 301",
        descripcion: "Consulta urgente programada",
      },
    ];

    return eventos;
  };

  const fetchEventos = async () => {
    try {
      const stored = localStorage.getItem(`agenda_${user!.id}`);
      if (stored) {
        const eventosGuardados = JSON.parse(stored);
        if (eventosGuardados.length > 0) {
          setEventos(eventosGuardados);
        } else {
          // Si está vacío, generar eventos de prueba
          const eventosPrueba = generarEventosPrueba();
          localStorage.setItem(`agenda_${user!.id}`, JSON.stringify(eventosPrueba));
          setEventos(eventosPrueba);
        }
      } else {
        // Si no hay datos guardados, generar eventos de prueba
        const eventosPrueba = generarEventosPrueba();
        localStorage.setItem(`agenda_${user!.id}`, JSON.stringify(eventosPrueba));
        setEventos(eventosPrueba);
      }
    } catch (error) {
      console.error("Error loading eventos:", error);
    } finally {
      setLoading(false);
    }
  };

  const saveEventos = async (eventosToSave: EventoAgenda[]) => {
    try {
      localStorage.setItem(`agenda_${user!.id}`, JSON.stringify(eventosToSave));
      setEventos(eventosToSave);
      toast({
        title: "¡Evento guardado!",
        description: "Los cambios se han guardado correctamente.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudieron guardar los eventos.",
      });
    }
  };

  const handleAddOrUpdate = (evento: EventoAgenda) => {
    let updatedEventos: EventoAgenda[];
    
    if (editingEvento && editingEvento.id) {
      updatedEventos = eventos.map((e) =>
        e.id === editingEvento.id ? evento : e
      );
    } else {
      const newEvento = {
        ...evento,
        id: `evento_${Date.now()}`,
      };
      updatedEventos = [...eventos, newEvento];
    }

    saveEventos(updatedEventos);
    setEditingEvento(null);
    setDialogOpen(false);
  };

  const handleDelete = (id: string) => {
    const updatedEventos = eventos.filter((e) => e.id !== id);
    saveEventos(updatedEventos);
    toast({
      title: "Evento eliminado",
      description: "El evento ha sido eliminado de tu agenda.",
    });
  };

  const handleEdit = (evento: EventoAgenda) => {
    setEditingEvento(evento);
    setDialogOpen(true);
  };

  // Obtener eventos del día seleccionado
  const eventosDelDia = useMemo(() => {
    if (!selectedDate) return [];
    const fechaStr = format(selectedDate, "yyyy-MM-dd");
    return eventos
      .filter((e) => e.fecha === fechaStr)
      .sort((a, b) => a.hora_inicio.localeCompare(b.hora_inicio));
  }, [eventos, selectedDate]);

  // Obtener fechas con eventos para el calendario
  const fechasConEventos = useMemo(() => {
    return eventos.map((e) => new Date(e.fecha));
  }, [eventos]);

  const getTipoBadge = (tipo?: string) => {
    const variants: Record<string, any> = {
      consulta: "default",
      cirugia: "destructive",
      visita: "secondary",
      otro: "outline",
    };
    return (
      <Badge variant={variants[tipo || "otro"] || "outline"}>
        {tipo ? tipo.charAt(0).toUpperCase() + tipo.slice(1) : "Otro"}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        Cargando agenda...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Agenda</h2>
          <p className="text-muted-foreground">
            Gestiona tu agenda y horarios médicos
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingEvento(null)}>
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Evento
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingEvento ? "Editar Evento" : "Nuevo Evento"}
              </DialogTitle>
              <DialogDescription>
                Agrega o edita un evento en tu agenda
              </DialogDescription>
            </DialogHeader>
            <EventoForm
              evento={editingEvento}
              selectedDate={selectedDate}
              onSave={handleAddOrUpdate}
              onCancel={() => {
                setDialogOpen(false);
                setEditingEvento(null);
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Calendario */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Calendario</CardTitle>
            <CardDescription>Selecciona una fecha para ver los eventos</CardDescription>
          </CardHeader>
          <CardContent>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              modifiers={{
                hasEvents: fechasConEventos,
              }}
              classNames={{
                day: cn(
                  "h-9 w-9 p-0 font-normal aria-selected:opacity-100",
                  "has-[.hasEvents]:bg-primary/20 has-[.hasEvents]:rounded-md"
                ),
              }}
              className="rounded-md border"
              locale={es}
            />
          </CardContent>
        </Card>

        {/* Eventos del día */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>
              {selectedDate
                ? format(selectedDate, "EEEE, d 'de' MMMM 'de' yyyy", { locale: es })
                : "Selecciona una fecha"}
            </CardTitle>
            <CardDescription>
              {eventosDelDia.length === 0
                ? "No hay eventos programados para este día"
                : `${eventosDelDia.length} ${eventosDelDia.length === 1 ? "evento" : "eventos"} programados`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {selectedDate ? (
              eventosDelDia.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <CalendarIcon className="h-16 w-16 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground mb-4">
                    No hay eventos programados para este día
                  </p>
                  <Button onClick={() => setDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Agregar Evento
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {eventosDelDia.map((evento) => (
                    <Card key={evento.id} className="border-l-4 border-l-primary">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <CardTitle className="text-lg flex items-center gap-2">
                              {evento.titulo}
                              {getTipoBadge(evento.tipo)}
                            </CardTitle>
                            <CardDescription className="mt-2 flex items-center gap-4 flex-wrap">
                              {evento.hora_inicio && (
                                <span className="flex items-center gap-1">
                                  <Clock className="h-4 w-4" />
                                  {evento.hora_inicio}
                                  {evento.hora_fin && ` - ${evento.hora_fin}`}
                                </span>
                              )}
                              {evento.ubicacion && (
                                <span className="flex items-center gap-1">
                                  <MapPin className="h-4 w-4" />
                                  {evento.ubicacion}
                                </span>
                              )}
                              {evento.paciente && (
                                <span className="flex items-center gap-1">
                                  <User className="h-4 w-4" />
                                  {evento.paciente}
                                </span>
                              )}
                            </CardDescription>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(evento)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(evento.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      {(evento.descripcion || evento.notas) && (
                        <CardContent className="pt-0">
                          {evento.descripcion && (
                            <p className="text-sm text-muted-foreground mb-2">
                              {evento.descripcion}
                            </p>
                          )}
                          {evento.notas && (
                            <div className="pt-2 border-t">
                              <p className="text-xs text-muted-foreground mb-1">Notas</p>
                              <p className="text-sm">{evento.notas}</p>
                            </div>
                          )}
                        </CardContent>
                      )}
                    </Card>
                  ))}
                </div>
              )
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                Selecciona una fecha en el calendario para ver los eventos
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

interface EventoFormProps {
  evento: EventoAgenda | null;
  selectedDate?: Date | undefined;
  onSave: (evento: EventoAgenda) => void;
  onCancel: () => void;
}

const EventoForm = ({ evento, selectedDate, onSave, onCancel }: EventoFormProps) => {
  const [formData, setFormData] = useState<EventoAgenda>({
    id: evento?.id || "",
    titulo: evento?.titulo || "",
    fecha: evento?.fecha || (selectedDate ? format(selectedDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd")),
    hora_inicio: evento?.hora_inicio || "09:00",
    hora_fin: evento?.hora_fin || "",
    descripcion: evento?.descripcion || "",
    ubicacion: evento?.ubicacion || "",
    paciente: evento?.paciente || "",
    tipo: evento?.tipo || "consulta",
    notas: evento?.notas || "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.titulo.trim()) {
      return;
    }
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="space-y-4 py-4">
        <div className="space-y-2">
          <Label htmlFor="titulo">Título *</Label>
          <Input
            id="titulo"
            value={formData.titulo}
            onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
            placeholder="Ej: Consulta con paciente"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="fecha">Fecha *</Label>
            <Input
              id="fecha"
              type="date"
              value={formData.fecha}
              onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="tipo">Tipo</Label>
            <Select
              value={formData.tipo}
              onValueChange={(value) => setFormData({ ...formData, tipo: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecciona un tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="consulta">Consulta</SelectItem>
                <SelectItem value="cirugia">Cirugía</SelectItem>
                <SelectItem value="visita">Visita</SelectItem>
                <SelectItem value="otro">Otro</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="hora_inicio">Hora de Inicio *</Label>
            <Input
              id="hora_inicio"
              type="time"
              value={formData.hora_inicio}
              onChange={(e) => setFormData({ ...formData, hora_inicio: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="hora_fin">Hora de Fin</Label>
            <Input
              id="hora_fin"
              type="time"
              value={formData.hora_fin}
              onChange={(e) => setFormData({ ...formData, hora_fin: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="paciente">Paciente</Label>
          <Input
            id="paciente"
            value={formData.paciente}
            onChange={(e) => setFormData({ ...formData, paciente: e.target.value })}
            placeholder="Nombre del paciente"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="ubicacion">Ubicación</Label>
          <Input
            id="ubicacion"
            value={formData.ubicacion}
            onChange={(e) => setFormData({ ...formData, ubicacion: e.target.value })}
            placeholder="Ej: Clínica Las Condes, Consultorio 5"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="descripcion">Descripción</Label>
          <Textarea
            id="descripcion"
            value={formData.descripcion}
            onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
            placeholder="Descripción del evento..."
            rows={3}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="notas">Notas Adicionales</Label>
          <Textarea
            id="notas"
            value={formData.notas}
            onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
            placeholder="Notas adicionales..."
            rows={2}
          />
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          <X className="h-4 w-4 mr-2" />
          Cancelar
        </Button>
        <Button type="submit">
          <Plus className="h-4 w-4 mr-2" />
          {evento ? "Guardar Cambios" : "Agregar Evento"}
        </Button>
      </DialogFooter>
    </form>
  );
};

