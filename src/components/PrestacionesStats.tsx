import { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, 
  Building2, 
  TrendingUp, 
  TrendingDown, 
  Activity,
  DollarSign,
  Award,
  AlertCircle
} from "lucide-react";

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

interface PrestacionesStatsProps {
  prestaciones: Prestacion[];
  periodoFiltro: string;
}

export const PrestacionesStats = ({ prestaciones, periodoFiltro }: PrestacionesStatsProps) => {
  // Filtrar prestaciones por período
  const prestacionesFiltradas = useMemo(() => {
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

  // Estadísticas generales
  const stats = useMemo(() => {
    // Cantidad de procedimientos distintos
    const procedimientosDistintos = new Set(prestacionesFiltradas.map((p) => p.tipo_prestacion)).size;
    
    // Top clínicas por cantidad de procedimientos
    const clinicasPorCantidad: Record<string, number> = {};
    prestacionesFiltradas.forEach((p) => {
      clinicasPorCantidad[p.institucion] = (clinicasPorCantidad[p.institucion] || 0) + 1;
    });
    const topClinicasPorCantidad = Object.entries(clinicasPorCantidad)
      .map(([clinica, cantidad]) => ({ clinica, cantidad }))
      .sort((a, b) => b.cantidad - a.cantidad)
      .slice(0, 5);

    // Top procedimientos por cantidad
    const procedimientosPorCantidad: Record<string, number> = {};
    prestacionesFiltradas.forEach((p) => {
      procedimientosPorCantidad[p.tipo_prestacion] = (procedimientosPorCantidad[p.tipo_prestacion] || 0) + 1;
    });
    const topProcedimientosPorCantidad = Object.entries(procedimientosPorCantidad)
      .map(([procedimiento, cantidad]) => ({ procedimiento, cantidad }))
      .sort((a, b) => b.cantidad - a.cantidad)
      .slice(0, 5);

    // Top procedimientos por monto total
    const procedimientosPorMonto: Record<string, number> = {};
    prestacionesFiltradas.forEach((p) => {
      procedimientosPorMonto[p.tipo_prestacion] = (procedimientosPorMonto[p.tipo_prestacion] || 0) + Number(p.monto);
    });
    const topProcedimientosPorMonto = Object.entries(procedimientosPorMonto)
      .map(([procedimiento, monto]) => ({ procedimiento, monto }))
      .sort((a, b) => b.monto - a.monto)
      .slice(0, 5);

    // Procedimientos menos rentables (monto promedio más bajo)
    const procedimientosPromedio: Record<string, { total: number; cantidad: number; promedio: number }> = {};
    prestacionesFiltradas.forEach((p) => {
      if (!procedimientosPromedio[p.tipo_prestacion]) {
        procedimientosPromedio[p.tipo_prestacion] = { total: 0, cantidad: 0, promedio: 0 };
      }
      procedimientosPromedio[p.tipo_prestacion].total += Number(p.monto);
      procedimientosPromedio[p.tipo_prestacion].cantidad += 1;
    });
    
    Object.keys(procedimientosPromedio).forEach((key) => {
      procedimientosPromedio[key].promedio = procedimientosPromedio[key].total / procedimientosPromedio[key].cantidad;
    });

    const menosRentables = Object.entries(procedimientosPromedio)
      .filter(([_, data]) => data.cantidad >= 2) // Al menos 2 procedimientos para calcular promedio
      .map(([procedimiento, data]) => ({ procedimiento, promedio: data.promedio, cantidad: data.cantidad }))
      .sort((a, b) => a.promedio - b.promedio)
      .slice(0, 5);

    // Top clínicas por monto total
    const clinicasPorMonto: Record<string, number> = {};
    prestacionesFiltradas.forEach((p) => {
      clinicasPorMonto[p.institucion] = (clinicasPorMonto[p.institucion] || 0) + Number(p.monto);
    });
    const topClinicasPorMonto = Object.entries(clinicasPorMonto)
      .map(([clinica, monto]) => ({ clinica, monto }))
      .sort((a, b) => b.monto - a.monto)
      .slice(0, 5);

    // Procedimiento más rentable (monto promedio más alto)
    const masRentables = Object.entries(procedimientosPromedio)
      .filter(([_, data]) => data.cantidad >= 2)
      .map(([procedimiento, data]) => ({ procedimiento, promedio: data.promedio, cantidad: data.cantidad }))
      .sort((a, b) => b.promedio - a.promedio)
      .slice(0, 5);

    // Promedio de monto por prestación
    const promedioMonto = prestacionesFiltradas.length > 0
      ? prestacionesFiltradas.reduce((sum, p) => sum + Number(p.monto), 0) / prestacionesFiltradas.length
      : 0;

    // Prestaciones pendientes
    const prestacionesPendientes = prestacionesFiltradas.filter((p) => p.estado !== "pagada").length;
    const porcentajePendiente = prestacionesFiltradas.length > 0
      ? (prestacionesPendientes / prestacionesFiltradas.length) * 100
      : 0;

    return {
      procedimientosDistintos,
      topClinicasPorCantidad,
      topProcedimientosPorCantidad,
      topProcedimientosPorMonto,
      menosRentables,
      masRentables,
      topClinicasPorMonto,
      promedioMonto,
      prestacionesPendientes,
      porcentajePendiente,
      totalPrestaciones: prestacionesFiltradas.length,
    };
  }, [prestacionesFiltradas]);

  if (prestaciones.length === 0) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Estadísticas Detalladas</h2>
        <p className="text-muted-foreground">
          Análisis completo de tus prestaciones y procedimientos
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Card: Procedimientos Distintos */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Procedimientos Distintos</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.procedimientosDistintos}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Tipos diferentes de prestaciones
            </p>
          </CardContent>
        </Card>

        {/* Card: Promedio por Prestación */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Promedio por Prestación</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${Math.round(stats.promedioMonto).toLocaleString("es-CL")}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Monto promedio por procedimiento
            </p>
          </CardContent>
        </Card>

        {/* Card: Prestaciones Pendientes */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">
              {stats.prestacionesPendientes}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.porcentajePendiente.toFixed(1)}% del total
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Top Clínicas por Cantidad */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            <CardTitle>Top Clínicas por Cantidad de Procedimientos</CardTitle>
          </div>
          <CardDescription>
            Instituciones donde realizas más prestaciones
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {stats.topClinicasPorCantidad.map((item, index) => (
              <div key={item.clinica} className="flex items-center justify-between p-3 rounded-lg border bg-muted/30">
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className="w-8 h-8 flex items-center justify-center">
                    {index + 1}
                  </Badge>
                  <span className="font-medium">{item.clinica}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-muted-foreground">
                    {item.cantidad} {item.cantidad === 1 ? "procedimiento" : "procedimientos"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Top Procedimientos por Cantidad */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            <CardTitle>Procedimientos Más Realizados</CardTitle>
          </div>
          <CardDescription>
            Tipos de prestaciones que más realizas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {stats.topProcedimientosPorCantidad.map((item, index) => (
              <div key={item.procedimiento} className="flex items-center justify-between p-3 rounded-lg border bg-muted/30">
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className="w-8 h-8 flex items-center justify-center">
                    {index + 1}
                  </Badge>
                  <span className="font-medium">{item.procedimiento}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-muted-foreground">
                    {item.cantidad} {item.cantidad === 1 ? "vez" : "veces"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Top Procedimientos por Monto */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <CardTitle>Procedimientos Más Rentables</CardTitle>
            </div>
            <CardDescription>
              Por monto total facturado
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.topProcedimientosPorMonto.map((item, index) => (
                <div key={item.procedimiento} className="flex items-center justify-between p-3 rounded-lg border bg-green-50/50 dark:bg-green-950/10">
                  <div className="flex items-center gap-3">
                    <Award className="h-4 w-4 text-green-600" />
                    <span className="font-medium text-sm">{item.procedimiento}</span>
                  </div>
                  <span className="font-bold text-green-700 dark:text-green-400">
                    ${item.monto.toLocaleString("es-CL")}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Procedimientos Menos Rentables */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5 text-amber-600" />
              <CardTitle>Menor Rentabilidad Promedio</CardTitle>
            </div>
            <CardDescription>
              Procedimientos con menor monto promedio
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.menosRentables.length > 0 ? (
                stats.menosRentables.map((item, index) => (
                  <div key={item.procedimiento} className="flex items-center justify-between p-3 rounded-lg border bg-amber-50/50 dark:bg-amber-950/10">
                    <div className="flex items-center gap-3 flex-1">
                      <AlertCircle className="h-4 w-4 text-amber-600" />
                      <div className="flex-1">
                        <span className="font-medium text-sm block">{item.procedimiento}</span>
                        <span className="text-xs text-muted-foreground">
                          {item.cantidad} {item.cantidad === 1 ? "vez" : "veces"}
                        </span>
                      </div>
                    </div>
                    <span className="font-bold text-amber-700 dark:text-amber-400">
                      ${Math.round(item.promedio).toLocaleString("es-CL")}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Se necesitan al menos 2 procedimientos del mismo tipo para calcular el promedio
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Clínicas por Monto */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-primary" />
            <CardTitle>Top Clínicas por Facturación</CardTitle>
          </div>
          <CardDescription>
            Instituciones que generan más ingresos
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {stats.topClinicasPorMonto.map((item, index) => {
              const cantidad = prestacionesFiltradas.filter((p) => p.institucion === item.clinica).length;
              const promedio = item.monto / cantidad;
              return (
                <div key={item.clinica} className="flex items-center justify-between p-4 rounded-lg border bg-muted/30">
                  <div className="flex items-center gap-3">
                    <Badge variant="default" className="w-8 h-8 flex items-center justify-center">
                      {index + 1}
                    </Badge>
                    <div>
                      <span className="font-semibold block">{item.clinica}</span>
                      <span className="text-xs text-muted-foreground">
                        {cantidad} {cantidad === 1 ? "procedimiento" : "procedimientos"} • 
                        Promedio: ${Math.round(promedio).toLocaleString("es-CL")}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-lg text-primary">
                      ${item.monto.toLocaleString("es-CL")}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};


