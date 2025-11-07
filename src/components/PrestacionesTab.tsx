import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, Filter, X, TrendingUp, DollarSign, Clock, CheckCircle } from "lucide-react";
import { AddPrestacionDialog } from "@/components/AddPrestacionDialog";
import { ImportCSVDialog } from "@/components/ImportCSVDialog";
import { PrestacionesTable } from "@/components/PrestacionesTable";
import { GenerateTestDataDialog } from "@/components/GenerateTestDataDialog";
import { PrestacionesCharts } from "@/components/PrestacionesCharts";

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

interface PrestacionesTabProps {
  prestaciones: Prestacion[];
  onUpdate: () => void;
  periodoFiltro: string;
  onPeriodoChange: (periodo: string) => void;
  loadingData: boolean;
}

export const PrestacionesTab = ({
  prestaciones,
  onUpdate,
  periodoFiltro,
  onPeriodoChange,
  loadingData,
}: PrestacionesTabProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterEstado, setFilterEstado] = useState<string>("all");
  const [filterInstitucion, setFilterInstitucion] = useState<string>("all");
  const [filterFechaDesde, setFilterFechaDesde] = useState<string>("");
  const [filterFechaHasta, setFilterFechaHasta] = useState<string>("");

  // Filtrar prestaciones
  const filteredPrestaciones = useMemo(() => {
    return prestaciones.filter((p) => {
      // Búsqueda por texto
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
          p.institucion.toLowerCase().includes(query) ||
          p.tipo_prestacion.toLowerCase().includes(query) ||
          p.notas?.toLowerCase().includes(query);
        if (!matchesSearch) return false;
      }

      // Filtro por estado
      if (filterEstado !== "all" && p.estado !== filterEstado) return false;

      // Filtro por institución
      if (filterInstitucion !== "all" && p.institucion !== filterInstitucion) return false;

      // Filtro por fecha
      if (filterFechaDesde) {
        const fechaDesde = new Date(filterFechaDesde);
        const fechaPrestacion = new Date(p.fecha);
        if (fechaPrestacion < fechaDesde) return false;
      }

      if (filterFechaHasta) {
        const fechaHasta = new Date(filterFechaHasta);
        const fechaPrestacion = new Date(p.fecha);
        if (fechaPrestacion > fechaHasta) return false;
      }

      return true;
    });
  }, [prestaciones, searchQuery, filterEstado, filterInstitucion, filterFechaDesde, filterFechaHasta]);

  // Obtener instituciones únicas para el filtro
  const institucionesUnicas = useMemo(() => {
    const instituciones = [...new Set(prestaciones.map((p) => p.institucion))].sort();
    return instituciones;
  }, [prestaciones]);

  // Proyección de pagos futuros
  const proyeccionPagos = useMemo(() => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    
    const pagosFuturos = prestaciones.filter((p) => {
      if (p.estado === "pagada") return false;
      if (!p.fecha_pago_estimada) return false;
      
      const fechaPago = new Date(p.fecha_pago_estimada);
      fechaPago.setHours(0, 0, 0, 0);
      return fechaPago >= hoy;
    }).sort((a, b) => {
      const fechaA = a.fecha_pago_estimada ? new Date(a.fecha_pago_estimada) : new Date(0);
      const fechaB = b.fecha_pago_estimada ? new Date(b.fecha_pago_estimada) : new Date(0);
      return fechaA.getTime() - fechaB.getTime();
    });

    // Agrupar por mes
    const pagosPorMes: Record<string, { fecha: string; monto: number; cantidad: number }> = {};
    
    pagosFuturos.forEach((p) => {
      if (p.fecha_pago_estimada) {
        const fecha = new Date(p.fecha_pago_estimada);
        const mesKey = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}`;
        const mesNombre = fecha.toLocaleDateString("es-CL", { month: "long", year: "numeric" });
        
        if (!pagosPorMes[mesKey]) {
          pagosPorMes[mesKey] = {
            fecha: mesNombre,
            monto: 0,
            cantidad: 0,
          };
        }
        
        pagosPorMes[mesKey].monto += Number(p.monto);
        pagosPorMes[mesKey].cantidad += 1;
      }
    });

    return {
      total: pagosFuturos.reduce((sum, p) => sum + Number(p.monto), 0),
      cantidad: pagosFuturos.length,
      proximos30Dias: pagosFuturos.filter((p) => {
        if (!p.fecha_pago_estimada) return false;
        const fechaPago = new Date(p.fecha_pago_estimada);
        const diasDiferencia = Math.ceil((fechaPago.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));
        return diasDiferencia <= 30;
      }).reduce((sum, p) => sum + Number(p.monto), 0),
      porMes: Object.values(pagosPorMes).slice(0, 6),
    };
  }, [prestaciones]);

  // Filtrar prestaciones por período para estadísticas
  const prestacionesPeriodo = useMemo(() => {
    if (periodoFiltro === "all") return prestaciones;
    
    const now = new Date();
    if (periodoFiltro === "month") {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      return prestaciones.filter((p) => new Date(p.fecha) >= startOfMonth);
    }
    
    if (periodoFiltro === "year") {
      const startOfYear = new Date(now.getFullYear(), 0, 1);
      return prestaciones.filter((p) => new Date(p.fecha) >= startOfYear);
    }
    
    return prestaciones;
  }, [prestaciones, periodoFiltro]);

  const totalFacturado = prestacionesPeriodo.reduce((sum, p) => sum + Number(p.monto), 0);
  const totalPendiente = prestacionesPeriodo
    .filter((p) => p.estado !== "pagada")
    .reduce((sum, p) => sum + Number(p.monto), 0);
  const totalPagado = prestacionesPeriodo
    .filter((p) => p.estado === "pagada")
    .reduce((sum, p) => sum + Number(p.monto), 0);

  const clearFilters = () => {
    setSearchQuery("");
    setFilterEstado("all");
    setFilterInstitucion("all");
    setFilterFechaDesde("");
    setFilterFechaHasta("");
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold">Prestaciones</h2>
          <p className="text-sm sm:text-base text-muted-foreground">
            Gestiona tus prestaciones y honorarios médicos
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs sm:text-sm font-medium whitespace-nowrap">Período:</label>
          <Select value={periodoFiltro} onValueChange={onPeriodoChange}>
            <SelectTrigger className="w-[130px] sm:w-[140px] text-xs sm:text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todo el tiempo</SelectItem>
              <SelectItem value="month">Este mes</SelectItem>
              <SelectItem value="year">Este año</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Cards de Resumen */}
      <div className="grid gap-4 sm:gap-6 sm:grid-cols-2 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium truncate">Total Facturado</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold truncate">
              ${totalFacturado.toLocaleString("es-CL")}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {periodoFiltro === "all" ? "Todo el tiempo" : periodoFiltro === "month" ? "Este mes" : "Este año"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium truncate">Pendiente de Pago</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">
              ${totalPendiente.toLocaleString("es-CL")}
            </div>
            <p className="text-xs text-muted-foreground">
              {prestaciones.filter((p) => p.estado !== "pagada").length} prestaciones
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pagado</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">
              ${totalPagado.toLocaleString("es-CL")}
            </div>
            <p className="text-xs text-muted-foreground">
              {prestaciones.filter((p) => p.estado === "pagada").length} prestaciones
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos de Resumen */}
      <PrestacionesCharts prestaciones={prestaciones} periodoFiltro={periodoFiltro} />

      {/* Proyección de pagos futuros */}
      {proyeccionPagos.cantidad > 0 && (
        <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-background">
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              <CardTitle className="text-lg sm:text-xl">Proyección de Pagos Futuros</CardTitle>
            </div>
            <CardDescription className="text-sm">
              Ingresos estimados basados en tus prestaciones pendientes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:gap-6 sm:grid-cols-2 md:grid-cols-3 mb-4 sm:mb-6">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground mb-1">Total Proyectado</p>
                <p className="text-xl sm:text-2xl font-bold text-primary truncate">
                  ${proyeccionPagos.total.toLocaleString("es-CL")}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {proyeccionPagos.cantidad} prestaciones
                </p>
              </div>
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground mb-1">Próximos 30 días</p>
                <p className="text-xl sm:text-2xl font-bold text-secondary truncate">
                  ${proyeccionPagos.proximos30Dias.toLocaleString("es-CL")}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Vencen este mes
                </p>
              </div>
              <div className="sm:col-span-2 md:col-span-1">
                <p className="text-xs sm:text-sm text-muted-foreground mb-1">Proyección por Mes</p>
                <div className="space-y-1.5 sm:space-y-2">
                  {proyeccionPagos.porMes.slice(0, 3).map((mes, idx) => (
                    <div key={idx} className="flex justify-between items-center text-xs sm:text-sm">
                      <span className="text-muted-foreground capitalize truncate">{mes.fecha}</span>
                      <span className="font-semibold ml-2">${mes.monto.toLocaleString("es-CL")}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card id="prestaciones">
        <CardHeader className="pb-3 sm:pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
            <div>
              <CardTitle className="text-lg sm:text-xl">Prestaciones</CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Listado de tus servicios médicos {filteredPrestaciones.length !== prestaciones.length && `(${filteredPrestaciones.length} de ${prestaciones.length})`}
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <GenerateTestDataDialog onSuccess={onUpdate} />
              <ImportCSVDialog onSuccess={onUpdate} />
              <AddPrestacionDialog onSuccess={onUpdate} />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 sm:space-y-4">
          {/* Filtros y búsqueda */}
          <div className="space-y-3 sm:space-y-4 p-3 sm:p-4 bg-muted/50 rounded-lg border">
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por institución, tipo o notas..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              {(searchQuery || filterEstado !== "all" || filterInstitucion !== "all" || filterFechaDesde || filterFechaHasta) && (
                <Button variant="outline" size="sm" onClick={clearFilters}>
                  <X className="h-4 w-4 mr-2" />
                  Limpiar
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Filter className="h-4 w-4" />
                  Estado
                </label>
                <Select value={filterEstado} onValueChange={setFilterEstado}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="pendiente">Pendiente</SelectItem>
                    <SelectItem value="bonificada">Bonificada</SelectItem>
                    <SelectItem value="pagada">Pagada</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Institución</label>
                <Select value={filterInstitucion} onValueChange={setFilterInstitucion}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas</SelectItem>
                    {institucionesUnicas.map((inst) => (
                      <SelectItem key={inst} value={inst}>
                        {inst}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Fecha desde</label>
                <Input
                  type="date"
                  value={filterFechaDesde}
                  onChange={(e) => setFilterFechaDesde(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Fecha hasta</label>
                <Input
                  type="date"
                  value={filterFechaHasta}
                  onChange={(e) => setFilterFechaHasta(e.target.value)}
                />
              </div>
            </div>
          </div>

          {loadingData ? (
            <div className="text-center py-8 text-muted-foreground">
              Cargando prestaciones...
            </div>
          ) : (
            <PrestacionesTable prestaciones={filteredPrestaciones} onUpdate={onUpdate} />
          )}
        </CardContent>
      </Card>
    </div>
  );
};
