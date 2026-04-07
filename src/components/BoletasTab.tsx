import { useState, useEffect, useMemo } from "react";
import { format, parseISO, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";
import { es } from "date-fns/locale";
import {
  FileText,
  Receipt,
  Send,
  CheckCircle2,
  Plus,
  Filter,
  Download,
  Eye,
  ChevronDown,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface Prestacion {
  id: string;
  fecha: string;
  institucion: string;
  tipo_prestacion: string;
  monto: number;
  estado: string;
  fecha_pago_estimada: string | null;
}

interface BoletasTabProps {
  prestaciones: Prestacion[];
}

interface Boleta {
  id: string;
  numero: number;
  fecha_emision: string;
  institucion: string;
  tipo: "boleta" | "factura";
  monto_total: number;
  estado: "emitida" | "enviada" | "pagada";
  prestacion_ids: string[];
  detalle: Array<{ tipo_prestacion: string; monto: number; fecha: string }>;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const formatCLP = (amount: number) =>
  new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    minimumFractionDigits: 0,
  }).format(amount);

const MONTHS = [
  { value: "0", label: "Enero" },
  { value: "1", label: "Febrero" },
  { value: "2", label: "Marzo" },
  { value: "3", label: "Abril" },
  { value: "4", label: "Mayo" },
  { value: "5", label: "Junio" },
  { value: "6", label: "Julio" },
  { value: "7", label: "Agosto" },
  { value: "8", label: "Septiembre" },
  { value: "9", label: "Octubre" },
  { value: "10", label: "Noviembre" },
  { value: "11", label: "Diciembre" },
];

const ESTADO_CONFIG: Record<
  Boleta["estado"],
  { label: string; className: string }
> = {
  emitida: {
    label: "Emitida",
    className: "bg-blue-100 text-blue-800 border-blue-200",
  },
  enviada: {
    label: "Enviada",
    className: "bg-yellow-100 text-yellow-800 border-yellow-200",
  },
  pagada: {
    label: "Pagada",
    className: "bg-green-100 text-green-800 border-green-200",
  },
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function BoletasTab({ prestaciones }: BoletasTabProps) {
  const { user } = useAuth();
  const { toast } = useToast();

  const storageKey = user ? `boletas_${user.id}` : "boletas_guest";

  // ── State ──────────────────────────────────────────────────────────────

  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(String(now.getMonth()));
  const [selectedYear, setSelectedYear] = useState(String(now.getFullYear()));

  // ids of prestaciones already linked to a boleta (persisted via boletas)
  const [boletas, setBoletas] = useState<Boleta[]>([]);

  // selection for generating a new boleta
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [docTipo, setDocTipo] = useState<"boleta" | "factura">("boleta");

  // historial filters
  const [filterMonth, setFilterMonth] = useState<string>("all");
  const [filterYear, setFilterYear] = useState<string>(String(now.getFullYear()));
  const [filterInstitucion, setFilterInstitucion] = useState<string>("all");
  const [filterEstado, setFilterEstado] = useState<string>("all");

  // detail dialog
  const [detailBoleta, setDetailBoleta] = useState<Boleta | null>(null);

  // ── Load / save boletas from localStorage ─────────────────────────────

  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        setBoletas(JSON.parse(stored) as Boleta[]);
      }
    } catch {
      // ignore
    }
  }, [storageKey]);

  const persistBoletas = (updated: Boleta[]) => {
    setBoletas(updated);
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  // ── Derived data ───────────────────────────────────────────────────────

  const boletadoIds = useMemo(
    () => new Set(boletas.flatMap((b) => b.prestacion_ids)),
    [boletas]
  );

  /** Prestaciones in the selected period that don't yet have a boleta */
  const prestacionesSinBoleta = useMemo(() => {
    const year = parseInt(selectedYear, 10);
    const month = parseInt(selectedMonth, 10);
    const periodStart = startOfMonth(new Date(year, month));
    const periodEnd = endOfMonth(new Date(year, month));

    return prestaciones.filter((p) => {
      if (boletadoIds.has(p.id)) return false;
      try {
        const fecha = parseISO(p.fecha);
        return isWithinInterval(fecha, { start: periodStart, end: periodEnd });
      } catch {
        return false;
      }
    });
  }, [prestaciones, selectedMonth, selectedYear, boletadoIds]);

  /** Group by institution */
  const byInstitucion = useMemo(() => {
    const map = new Map<string, Prestacion[]>();
    for (const p of prestacionesSinBoleta) {
      if (!map.has(p.institucion)) map.set(p.institucion, []);
      map.get(p.institucion)!.push(p);
    }
    return map;
  }, [prestacionesSinBoleta]);

  /** Unique institutions across ALL prestaciones (for filter dropdown) */
  const allInstituciones = useMemo(() => {
    return Array.from(new Set(boletas.map((b) => b.institucion))).sort();
  }, [boletas]);

  /** Selected prestaciones summary */
  const selectionSummary = useMemo(() => {
    const selected = prestacionesSinBoleta.filter((p) => selectedIds.has(p.id));
    const total = selected.reduce((acc, p) => acc + p.monto, 0);
    const institutions = Array.from(new Set(selected.map((p) => p.institucion)));
    return { count: selected.length, total, institutions };
  }, [selectedIds, prestacionesSinBoleta]);

  /** Available years for selectors */
  const availableYears = useMemo(() => {
    const years = new Set<number>([now.getFullYear(), now.getFullYear() - 1]);
    boletas.forEach((b) => {
      try {
        years.add(parseISO(b.fecha_emision).getFullYear());
      } catch {
        // ignore
      }
    });
    return Array.from(years).sort((a, b) => b - a);
  }, [boletas, now]);

  /** Filtered historial */
  const filteredBoletas = useMemo(() => {
    return boletas
      .filter((b) => {
        if (filterInstitucion !== "all" && b.institucion !== filterInstitucion)
          return false;
        if (filterEstado !== "all" && b.estado !== filterEstado) return false;
        if (filterMonth !== "all" || filterYear) {
          try {
            const fecha = parseISO(b.fecha_emision);
            if (
              filterMonth !== "all" &&
              fecha.getMonth() !== parseInt(filterMonth, 10)
            )
              return false;
            if (
              filterYear &&
              fecha.getFullYear() !== parseInt(filterYear, 10)
            )
              return false;
          } catch {
            // ignore
          }
        }
        return true;
      })
      .sort((a, b) => b.numero - a.numero);
  }, [boletas, filterMonth, filterYear, filterInstitucion, filterEstado]);

  // ── Selection helpers ──────────────────────────────────────────────────

  const togglePrestacion = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleInstitucion = (institucion: string, checked: boolean) => {
    const ids = byInstitucion.get(institucion)?.map((p) => p.id) ?? [];
    setSelectedIds((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => (checked ? next.add(id) : next.delete(id)));
      return next;
    });
  };

  const isInstitucionAllSelected = (institucion: string) => {
    const ids = byInstitucion.get(institucion)?.map((p) => p.id) ?? [];
    return ids.length > 0 && ids.every((id) => selectedIds.has(id));
  };

  const isInstitucionPartialSelected = (institucion: string) => {
    const ids = byInstitucion.get(institucion)?.map((p) => p.id) ?? [];
    return ids.some((id) => selectedIds.has(id)) && !isInstitucionAllSelected(institucion);
  };

  // ── Generate boleta ────────────────────────────────────────────────────

  const handleGenerar = () => {
    if (selectedIds.size === 0) {
      toast({
        variant: "destructive",
        title: "Selección vacía",
        description: "Selecciona al menos una prestación para generar el documento.",
      });
      return;
    }

    if (selectionSummary.institutions.length > 1) {
      toast({
        variant: "destructive",
        title: "Múltiples instituciones",
        description:
          "Solo puedes generar un documento por institución a la vez. Selecciona prestaciones de una sola institución.",
      });
      return;
    }

    const selectedPrestaciones = prestacionesSinBoleta.filter((p) =>
      selectedIds.has(p.id)
    );
    const institucion = selectedPrestaciones[0].institucion;
    const nextNumero = boletas.length > 0 ? Math.max(...boletas.map((b) => b.numero)) + 1 : 1;

    const newBoleta: Boleta = {
      id: `boleta_${Date.now()}`,
      numero: nextNumero,
      fecha_emision: new Date().toISOString(),
      institucion,
      tipo: docTipo,
      monto_total: selectionSummary.total,
      estado: "emitida",
      prestacion_ids: selectedPrestaciones.map((p) => p.id),
      detalle: selectedPrestaciones.map((p) => ({
        tipo_prestacion: p.tipo_prestacion,
        monto: p.monto,
        fecha: p.fecha,
      })),
    };

    persistBoletas([...boletas, newBoleta]);
    setSelectedIds(new Set());

    toast({
      title: "Documento generado",
      description: `${docTipo === "boleta" ? "Boleta de Honorarios" : "Factura"} N° ${nextNumero} emitida por ${formatCLP(newBoleta.monto_total)}.`,
    });
  };

  // ── Update boleta estado ───────────────────────────────────────────────

  const updateEstado = (id: string, newEstado: Boleta["estado"]) => {
    const updated = boletas.map((b) =>
      b.id === id ? { ...b, estado: newEstado } : b
    );
    persistBoletas(updated);

    const estadoLabel = ESTADO_CONFIG[newEstado].label;
    toast({
      title: "Estado actualizado",
      description: `El documento fue marcado como "${estadoLabel}".`,
    });
  };

  // ── Year options for period selector ──────────────────────────────────

  const periodYears = [now.getFullYear(), now.getFullYear() - 1, now.getFullYear() - 2];

  // ── Render ─────────────────────────────────────────────────────────────

  return (
    <>
      <Tabs defaultValue="generar" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="generar" className="gap-2">
            <Plus className="h-4 w-4" />
            Generar Boleta
          </TabsTrigger>
          <TabsTrigger value="historial" className="gap-2">
            <FileText className="h-4 w-4" />
            Historial
          </TabsTrigger>
        </TabsList>

        {/* ================================================================
            TAB 1 — Generar Boleta
        ================================================================ */}
        <TabsContent value="generar">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
            {/* Left: period + table */}
            <div className="flex-1 space-y-6">
              {/* Period selector */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Filter className="h-4 w-4 text-muted-foreground" />
                    Período
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-3">
                    <div className="flex-1 space-y-1">
                      <Label className="text-xs text-muted-foreground">Mes</Label>
                      <Select
                        value={selectedMonth}
                        onValueChange={(v) => {
                          setSelectedMonth(v);
                          setSelectedIds(new Set());
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {MONTHS.map((m) => (
                            <SelectItem key={m.value} value={m.value}>
                              {m.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="w-28 space-y-1">
                      <Label className="text-xs text-muted-foreground">Año</Label>
                      <Select
                        value={selectedYear}
                        onValueChange={(v) => {
                          setSelectedYear(v);
                          setSelectedIds(new Set());
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {periodYears.map((y) => (
                            <SelectItem key={y} value={String(y)}>
                              {y}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Prestaciones sin boleta */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">
                    Prestaciones sin documento
                  </CardTitle>
                  <CardDescription>
                    {MONTHS[parseInt(selectedMonth, 10)]?.label} {selectedYear} —{" "}
                    {prestacionesSinBoleta.length} prestaciones pendientes
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  {prestacionesSinBoleta.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-muted-foreground gap-2">
                      <CheckCircle2 className="h-8 w-8 text-green-400" />
                      <p className="text-sm">
                        Todas las prestaciones de este período ya tienen documento emitido.
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y">
                      {Array.from(byInstitucion.entries()).map(
                        ([institucion, items]) => {
                          const subtotal = items.reduce((s, p) => s + p.monto, 0);
                          const allSelected = isInstitucionAllSelected(institucion);
                          const partialSelected = isInstitucionPartialSelected(institucion);

                          return (
                            <div key={institucion}>
                              {/* Institution header row */}
                              <div className="flex items-center justify-between px-6 py-3 bg-muted/40">
                                <label className="flex items-center gap-3 cursor-pointer select-none">
                                  <input
                                    type="checkbox"
                                    className="h-4 w-4 rounded border-gray-300 accent-primary"
                                    checked={allSelected}
                                    ref={(el) => {
                                      if (el) el.indeterminate = partialSelected;
                                    }}
                                    onChange={(e) =>
                                      toggleInstitucion(institucion, e.target.checked)
                                    }
                                  />
                                  <span className="text-sm font-semibold text-foreground">
                                    {institucion}
                                  </span>
                                  <span className="text-xs text-muted-foreground">
                                    — Seleccionar todas ({items.length})
                                  </span>
                                </label>
                                <span className="text-sm font-medium text-foreground">
                                  Subtotal: {formatCLP(subtotal)}
                                </span>
                              </div>

                              {/* Rows */}
                              <Table>
                                <TableHeader>
                                  <TableRow className="hover:bg-transparent">
                                    <TableHead className="w-10 pl-6" />
                                    <TableHead>Fecha</TableHead>
                                    <TableHead>Tipo Prestación</TableHead>
                                    <TableHead className="text-right pr-6">
                                      Monto
                                    </TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {items.map((p) => (
                                    <TableRow
                                      key={p.id}
                                      className="cursor-pointer"
                                      onClick={() => togglePrestacion(p.id)}
                                    >
                                      <TableCell className="pl-6">
                                        <input
                                          type="checkbox"
                                          className="h-4 w-4 rounded border-gray-300 accent-primary"
                                          checked={selectedIds.has(p.id)}
                                          onChange={() => togglePrestacion(p.id)}
                                          onClick={(e) => e.stopPropagation()}
                                        />
                                      </TableCell>
                                      <TableCell className="text-sm">
                                        {(() => {
                                          try {
                                            return format(parseISO(p.fecha), "dd MMM yyyy", { locale: es });
                                          } catch {
                                            return p.fecha;
                                          }
                                        })()}
                                      </TableCell>
                                      <TableCell className="text-sm">
                                        {p.tipo_prestacion}
                                      </TableCell>
                                      <TableCell className="text-right pr-6 text-sm font-medium">
                                        {formatCLP(p.monto)}
                                      </TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </div>
                          );
                        }
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Right: Summary panel */}
            <div className="w-full lg:w-80 shrink-0">
              <Card className="sticky top-4">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Receipt className="h-4 w-4 text-muted-foreground" />
                    Resumen
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {selectionSummary.count === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      Selecciona prestaciones para generar un documento.
                    </p>
                  ) : (
                    <>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Prestaciones</span>
                          <span className="font-medium">{selectionSummary.count}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Institución</span>
                          <span className="font-medium text-right max-w-[160px] truncate">
                            {selectionSummary.institutions.length === 1
                              ? selectionSummary.institutions[0]
                              : (
                                <span className="text-destructive text-xs">
                                  Múltiples instituciones
                                </span>
                              )}
                          </span>
                        </div>
                        <Separator />
                        <div className="flex justify-between">
                          <span className="text-sm font-semibold">Total</span>
                          <span className="text-lg font-bold text-primary">
                            {formatCLP(selectionSummary.total)}
                          </span>
                        </div>
                      </div>
                    </>
                  )}

                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">
                      Tipo de documento
                    </Label>
                    <Select
                      value={docTipo}
                      onValueChange={(v) => setDocTipo(v as "boleta" | "factura")}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="boleta">Boleta de Honorarios</SelectItem>
                        <SelectItem value="factura">Factura</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button
                    className="w-full gap-2"
                    disabled={selectionSummary.count === 0}
                    onClick={handleGenerar}
                  >
                    <Plus className="h-4 w-4" />
                    Generar Documento
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* ================================================================
            TAB 2 — Historial
        ================================================================ */}
        <TabsContent value="historial">
          <div className="space-y-6">
            {/* Filters */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  Filtros
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Mes</Label>
                    <Select value={filterMonth} onValueChange={setFilterMonth}>
                      <SelectTrigger>
                        <SelectValue placeholder="Todos" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todos</SelectItem>
                        {MONTHS.map((m) => (
                          <SelectItem key={m.value} value={m.value}>
                            {m.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Año</Label>
                    <Select value={filterYear} onValueChange={setFilterYear}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {availableYears.map((y) => (
                          <SelectItem key={y} value={String(y)}>
                            {y}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">
                      Institución
                    </Label>
                    <Select
                      value={filterInstitucion}
                      onValueChange={setFilterInstitucion}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Todas" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todas</SelectItem>
                        {allInstituciones.map((inst) => (
                          <SelectItem key={inst} value={inst}>
                            {inst}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Estado</Label>
                    <Select value={filterEstado} onValueChange={setFilterEstado}>
                      <SelectTrigger>
                        <SelectValue placeholder="Todos" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todos</SelectItem>
                        <SelectItem value="emitida">Emitida</SelectItem>
                        <SelectItem value="enviada">Enviada</SelectItem>
                        <SelectItem value="pagada">Pagada</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Table */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">
                  Documentos emitidos
                </CardTitle>
                <CardDescription>
                  {filteredBoletas.length} documento
                  {filteredBoletas.length !== 1 ? "s" : ""} encontrado
                  {filteredBoletas.length !== 1 ? "s" : ""}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                {filteredBoletas.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-muted-foreground gap-2">
                    <FileText className="h-8 w-8" />
                    <p className="text-sm">No hay documentos para los filtros seleccionados.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="pl-6">N° Doc.</TableHead>
                          <TableHead>Fecha Emisión</TableHead>
                          <TableHead>Institución</TableHead>
                          <TableHead>Tipo</TableHead>
                          <TableHead className="text-right">Monto Total</TableHead>
                          <TableHead>Estado</TableHead>
                          <TableHead className="text-right pr-6">Acciones</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredBoletas.map((boleta) => {
                          const estadoCfg = ESTADO_CONFIG[boleta.estado];
                          return (
                            <TableRow key={boleta.id}>
                              <TableCell className="pl-6 font-mono font-medium">
                                #{String(boleta.numero).padStart(4, "0")}
                              </TableCell>
                              <TableCell className="text-sm">
                                {(() => {
                                  try {
                                    return format(
                                      parseISO(boleta.fecha_emision),
                                      "dd MMM yyyy",
                                      { locale: es }
                                    );
                                  } catch {
                                    return boleta.fecha_emision;
                                  }
                                })()}
                              </TableCell>
                              <TableCell className="text-sm max-w-[160px] truncate">
                                {boleta.institucion}
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-1.5 text-sm">
                                  {boleta.tipo === "boleta" ? (
                                    <Receipt className="h-3.5 w-3.5 text-muted-foreground" />
                                  ) : (
                                    <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                                  )}
                                  {boleta.tipo === "boleta"
                                    ? "Boleta"
                                    : "Factura"}
                                </div>
                              </TableCell>
                              <TableCell className="text-right font-medium">
                                {formatCLP(boleta.monto_total)}
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant="outline"
                                  className={`text-xs ${estadoCfg.className}`}
                                >
                                  {estadoCfg.label}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right pr-6">
                                <div className="flex items-center justify-end gap-1">
                                  {/* Ver detalle */}
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0"
                                    title="Ver detalle"
                                    onClick={() => setDetailBoleta(boleta)}
                                  >
                                    <Eye className="h-4 w-4" />
                                  </Button>

                                  {/* Marcar como enviada */}
                                  {boleta.estado === "emitida" && (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-8 w-8 p-0 text-yellow-600 hover:text-yellow-700"
                                      title="Marcar como enviada"
                                      onClick={() =>
                                        updateEstado(boleta.id, "enviada")
                                      }
                                    >
                                      <Send className="h-4 w-4" />
                                    </Button>
                                  )}

                                  {/* Marcar como pagada */}
                                  {(boleta.estado === "emitida" ||
                                    boleta.estado === "enviada") && (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-8 w-8 p-0 text-green-600 hover:text-green-700"
                                      title="Marcar como pagada"
                                      onClick={() =>
                                        updateEstado(boleta.id, "pagada")
                                      }
                                    >
                                      <CheckCircle2 className="h-4 w-4" />
                                    </Button>
                                  )}
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* ================================================================
          Detail Dialog
      ================================================================ */}
      <Dialog open={!!detailBoleta} onOpenChange={() => setDetailBoleta(null)}>
        <DialogContent className="max-w-lg">
          {detailBoleta && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  {detailBoleta.tipo === "boleta" ? (
                    <Receipt className="h-5 w-5 text-primary" />
                  ) : (
                    <FileText className="h-5 w-5 text-primary" />
                  )}
                  {detailBoleta.tipo === "boleta"
                    ? "Boleta de Honorarios"
                    : "Factura"}{" "}
                  N° {String(detailBoleta.numero).padStart(4, "0")}
                </DialogTitle>
                <DialogDescription>
                  Emitida el{" "}
                  {(() => {
                    try {
                      return format(
                        parseISO(detailBoleta.fecha_emision),
                        "dd 'de' MMMM 'de' yyyy",
                        { locale: es }
                      );
                    } catch {
                      return detailBoleta.fecha_emision;
                    }
                  })()}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-2">
                {/* Metadata */}
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5">
                      Institución
                    </p>
                    <p className="font-medium">{detailBoleta.institucion}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5">
                      Estado
                    </p>
                    <Badge
                      variant="outline"
                      className={`text-xs ${ESTADO_CONFIG[detailBoleta.estado].className}`}
                    >
                      {ESTADO_CONFIG[detailBoleta.estado].label}
                    </Badge>
                  </div>
                </div>

                <Separator />

                {/* Detalle de prestaciones */}
                <div>
                  <p className="text-sm font-semibold mb-2">
                    Detalle de prestaciones
                  </p>
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="pl-0">Fecha</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead className="text-right pr-0">Monto</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {detailBoleta.detalle.map((d, i) => (
                        <TableRow key={i}>
                          <TableCell className="pl-0 text-sm">
                            {(() => {
                              try {
                                return format(parseISO(d.fecha), "dd MMM yyyy", {
                                  locale: es,
                                });
                              } catch {
                                return d.fecha;
                              }
                            })()}
                          </TableCell>
                          <TableCell className="text-sm">
                            {d.tipo_prestacion}
                          </TableCell>
                          <TableCell className="text-right pr-0 text-sm font-medium">
                            {formatCLP(d.monto)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <Separator />

                {/* Total */}
                <div className="flex justify-between items-center">
                  <span className="text-sm font-semibold">Total</span>
                  <span className="text-xl font-bold text-primary">
                    {formatCLP(detailBoleta.monto_total)}
                  </span>
                </div>
              </div>

              <DialogFooter className="gap-2">
                {detailBoleta.estado === "emitida" && (
                  <Button
                    variant="outline"
                    className="gap-2"
                    onClick={() => {
                      updateEstado(detailBoleta.id, "enviada");
                      setDetailBoleta({ ...detailBoleta, estado: "enviada" });
                    }}
                  >
                    <Send className="h-4 w-4" />
                    Marcar enviada
                  </Button>
                )}
                {(detailBoleta.estado === "emitida" ||
                  detailBoleta.estado === "enviada") && (
                  <Button
                    className="gap-2"
                    onClick={() => {
                      updateEstado(detailBoleta.id, "pagada");
                      setDetailBoleta({ ...detailBoleta, estado: "pagada" });
                    }}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Marcar pagada
                  </Button>
                )}
                {detailBoleta.estado === "pagada" && (
                  <Button variant="outline" onClick={() => setDetailBoleta(null)}>
                    Cerrar
                  </Button>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
