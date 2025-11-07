import { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bar, BarChart, Line, LineChart, XAxis, YAxis, CartesianGrid, Legend, ResponsiveContainer } from "recharts";
import { format, startOfMonth, endOfMonth, eachMonthOfInterval, addMonths } from "date-fns";
import { es } from "date-fns/locale/es";
import { TrendingUp, Building2, BarChart3 } from "lucide-react";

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

interface PrestacionesChartsProps {
  prestaciones: Prestacion[];
  periodoFiltro: string;
}

export const PrestacionesCharts = ({ prestaciones, periodoFiltro }: PrestacionesChartsProps) => {
  // Calcular datos de tendencia (separado para el gráfico de línea)
  const datosTendencia = useMemo(() => {
    if (!prestaciones || prestaciones.length === 0) return [];

    let prestacionesFiltradas = prestaciones;
    if (periodoFiltro !== "all") {
      const now = new Date();
      if (periodoFiltro === "month") {
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        prestacionesFiltradas = prestaciones.filter((p) => new Date(p.fecha) >= startOfMonth);
      } else if (periodoFiltro === "year") {
        const startOfYear = new Date(now.getFullYear(), 0, 1);
        prestacionesFiltradas = prestaciones.filter((p) => new Date(p.fecha) >= startOfYear);
      }
    }

    const fechasHistoricas = prestacionesFiltradas.map((p) => new Date(p.fecha));
    const fechasProyectadas = prestaciones
      .filter((p) => p.fecha_pago_estimada && p.estado !== "pagada")
      .map((p) => new Date(p.fecha_pago_estimada!));
    
    const todasLasFechas = [...fechasHistoricas, ...fechasProyectadas];
    if (todasLasFechas.length === 0) return [];

    const fechaMin = new Date(Math.min(...todasLasFechas.map((f) => f.getTime())));
    const fechaMax = new Date(Math.max(...todasLasFechas.map((f) => f.getTime())));
    const hoy = new Date();
    
    const fechaMaxProyeccion = fechasProyectadas.length > 0
      ? addMonths(hoy, 6)
      : fechaMax > hoy ? fechaMax : hoy;
    
    const fechaFinal = fechaMax > fechaMaxProyeccion ? fechaMax : fechaMaxProyeccion;

    const mesesHistoricos = eachMonthOfInterval({
      start: startOfMonth(fechaMin),
      end: startOfMonth(fechaFinal),
    });

    const datosPorMes: Record<string, { mes: string; historica: number; proyectada: number }> = {};

    mesesHistoricos.forEach((mes) => {
      const mesKey = format(mes, "yyyy-MM");
      const mesNombre = format(mes, "MMM yyyy", { locale: es });
      datosPorMes[mesKey] = {
        mes: mesNombre,
        historica: 0,
        proyectada: 0,
      };
    });

    prestacionesFiltradas.forEach((p) => {
      const fechaPrestacion = new Date(p.fecha);
      const mesKey = format(fechaPrestacion, "yyyy-MM");
      if (datosPorMes[mesKey]) {
        datosPorMes[mesKey].historica += Number(p.monto);
      }
    });

    const prestacionesFuturas = prestaciones.filter((p) => {
      if (p.estado === "pagada") return false;
      if (!p.fecha_pago_estimada) return false;
      const fechaPago = new Date(p.fecha_pago_estimada);
      return fechaPago > hoy;
    });

    prestacionesFuturas.forEach((p) => {
      if (p.fecha_pago_estimada) {
        const fechaPago = new Date(p.fecha_pago_estimada);
        const mesKey = format(fechaPago, "yyyy-MM");
        const mesNombre = format(fechaPago, "MMM yyyy", { locale: es });

        if (!datosPorMes[mesKey]) {
          datosPorMes[mesKey] = {
            mes: mesNombre,
            historica: 0,
            proyectada: 0,
          };
        }
        datosPorMes[mesKey].proyectada += Number(p.monto);
      }
    });

    return Object.entries(datosPorMes)
      .sort(([keyA], [keyB]) => keyA.localeCompare(keyB))
      .map(([_, data]) => data);
  }, [prestaciones, periodoFiltro]);

  // Calcular facturación mensual histórica con distribución por clínica
  const facturacionMensual = useMemo(() => {
    if (!prestaciones || prestaciones.length === 0) return [];

    // Filtrar por período si es necesario
    let prestacionesFiltradas = prestaciones;
    if (periodoFiltro !== "all") {
      const now = new Date();
      if (periodoFiltro === "month") {
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        prestacionesFiltradas = prestaciones.filter((p) => new Date(p.fecha) >= startOfMonth);
      } else if (periodoFiltro === "year") {
        const startOfYear = new Date(now.getFullYear(), 0, 1);
        prestacionesFiltradas = prestaciones.filter((p) => new Date(p.fecha) >= startOfYear);
      }
    }

    // Obtener el rango de fechas (incluyendo proyectadas)
    const fechasHistoricas = prestacionesFiltradas.map((p) => new Date(p.fecha));
    const fechasProyectadas = prestaciones
      .filter((p) => p.fecha_pago_estimada && p.estado !== "pagada")
      .map((p) => new Date(p.fecha_pago_estimada!));
    
    const todasLasFechas = [...fechasHistoricas, ...fechasProyectadas];
    if (todasLasFechas.length === 0) return [];

    const fechaMin = new Date(Math.min(...todasLasFechas.map((f) => f.getTime())));
    const fechaMax = new Date(Math.max(...todasLasFechas.map((f) => f.getTime())));
    const hoy = new Date();
    
    // Extender hasta 6 meses en el futuro si hay proyecciones
    const fechaMaxProyeccion = fechasProyectadas.length > 0
      ? addMonths(hoy, 6)
      : fechaMax > hoy ? fechaMax : hoy;
    
    const fechaFinal = fechaMax > fechaMaxProyeccion ? fechaMax : fechaMaxProyeccion;

    // Generar meses desde el primero hasta el último (incluyendo futuros)
    const mesesHistoricos = eachMonthOfInterval({
      start: startOfMonth(fechaMin),
      end: startOfMonth(fechaFinal),
    });

    // Obtener top clínicas (máximo 8 para no saturar el gráfico)
    const institucionesUnicas = [...new Set(prestacionesFiltradas.map((p) => p.institucion))];
    const topClinicas = institucionesUnicas
      .map((inst) => ({
        nombre: inst,
        total: prestacionesFiltradas
          .filter((p) => p.institucion === inst)
          .reduce((sum, p) => sum + Number(p.monto), 0),
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 8)
      .map((c) => c.nombre);

    // Agrupar por mes con distribución por clínica
    const datosPorMes: Record<string, any> = {};

    mesesHistoricos.forEach((mes) => {
      const mesKey = format(mes, "yyyy-MM");
      const mesNombre = format(mes, "MMM yyyy", { locale: es });
      const datos: any = {
        mes: mesNombre,
      };
      
      // Inicializar cada clínica en 0
      topClinicas.forEach((clinica) => {
        datos[clinica] = 0;
      });
      
      // Agregar campo "Otros" para clínicas no top
      datos["Otros"] = 0;
      
      datosPorMes[mesKey] = datos;
    });

    // Agregar datos históricos agrupados por clínica
    prestacionesFiltradas.forEach((p) => {
      const fechaPrestacion = new Date(p.fecha);
      const mesKey = format(fechaPrestacion, "yyyy-MM");
      if (datosPorMes[mesKey]) {
        if (topClinicas.includes(p.institucion)) {
          datosPorMes[mesKey][p.institucion] += Number(p.monto);
        } else {
          datosPorMes[mesKey]["Otros"] += Number(p.monto);
        }
      }
    });

    // Convertir a array y ordenar por mesKey
    const datos = Object.entries(datosPorMes)
      .sort(([keyA], [keyB]) => keyA.localeCompare(keyB))
      .map(([_, data]) => data);
    
    // Agregar las topClinicas a los datos para que el gráfico las use
    (datos as any).topClinicas = topClinicas;
    
    return datos;
  }, [prestaciones, periodoFiltro]);

  // Calcular facturación por clínica
  const facturacionPorClinica = useMemo(() => {
    if (!prestaciones || prestaciones.length === 0) return [];

    const datosPorClinica: Record<
      string,
      { clinica: string; total: number; pagada: number; pendiente: number; cantidad: number }
    > = {};

    prestaciones.forEach((p) => {
      if (!datosPorClinica[p.institucion]) {
        datosPorClinica[p.institucion] = {
          clinica: p.institucion,
          total: 0,
          pagada: 0,
          pendiente: 0,
          cantidad: 0,
        };
      }

      datosPorClinica[p.institucion].total += Number(p.monto);
      datosPorClinica[p.institucion].cantidad += 1;

      if (p.estado === "pagada") {
        datosPorClinica[p.institucion].pagada += Number(p.monto);
      } else {
        datosPorClinica[p.institucion].pendiente += Number(p.monto);
      }
    });

    return Object.values(datosPorClinica)
      .sort((a, b) => b.total - a.total)
      .slice(0, 10); // Top 10 clínicas
  }, [prestaciones]);

  // Obtener top clínicas para configurar colores
  const topClinicasParaGrafico = useMemo(() => {
    if (!prestaciones || prestaciones.length === 0) return [];
    const instituciones = [...new Set(prestaciones.map((p) => p.institucion))];
    return instituciones
      .map((inst) => ({
        nombre: inst,
        total: prestaciones
          .filter((p) => p.institucion === inst)
          .reduce((sum, p) => sum + Number(p.monto), 0),
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 8)
      .map((c) => c.nombre);
  }, [prestaciones]);

  // Generar colores basados en el logo (primary azul y secondary verde/teal) con distintos tonos
  const coloresClinicas = [
    "hsl(221 83% 53%)",      // Primary azul (logo)
    "hsl(221 83% 63%)",      // Primary azul más claro
    "hsl(221 83% 43%)",      // Primary azul más oscuro
    "hsl(159 61% 51%)",      // Secondary verde/teal (logo)
    "hsl(159 61% 61%)",      // Secondary verde más claro
    "hsl(159 61% 41%)",      // Secondary verde más oscuro
    "hsl(221 70% 58%)",      // Azul intermedio
    "hsl(159 70% 56%)",      // Verde intermedio
    "hsl(221 60% 50%)",      // Azul más saturado
    "hsl(159 50% 48%)",      // Verde más saturado
    "hsl(0 0% 45%)",         // Gray para "Otros"
  ];

  // Configuración de colores para los gráficos
  const chartConfig = useMemo(() => {
    const config: any = {
      pagada: {
        label: "Pagada",
        color: "hsl(159 61% 51%)", // Secondary verde del logo
      },
      pendiente: {
        label: "Pendiente",
        color: "hsl(221 83% 53%)", // Primary azul del logo (más suave que amber)
      },
      historica: {
        label: "Histórica",
        color: "hsl(221 83% 53%)", // Primary azul del logo
      },
      proyectada: {
        label: "Proyectada",
        color: "hsl(159 61% 51%)", // Secondary verde del logo
      },
    };

    // Agregar colores para cada clínica top
    topClinicasParaGrafico.forEach((clinica, index) => {
      config[clinica] = {
        label: clinica,
        color: coloresClinicas[index % coloresClinicas.length],
      };
    });

    config["Otros"] = {
      label: "Otras Clínicas",
      color: coloresClinicas[coloresClinicas.length - 1],
    };

    return config;
  }, [topClinicasParaGrafico]);

  if (prestaciones.length === 0) {
    return null;
  }

  return (
    <Card className="border-2">
      <CardHeader className="pb-4">
        <CardTitle className="text-2xl font-bold">Análisis de Facturación</CardTitle>
        <CardDescription>
          Visualiza tu desempeño financiero con gráficos detallados
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="mensual" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="mensual" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Mensual
            </TabsTrigger>
            <TabsTrigger value="clinicas" className="flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              Por Clínica
            </TabsTrigger>
            <TabsTrigger value="tendencia" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Tendencia
            </TabsTrigger>
          </TabsList>

          <TabsContent value="mensual" className="mt-0">
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-1">Facturación Mensual por Clínica</h3>
                <p className="text-sm text-muted-foreground">
                  Distribución de facturación mensual desglosada por institución (Top 8 clínicas)
                </p>
              </div>
              <ChartContainer config={chartConfig} className="h-[500px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={facturacionMensual} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis
                      dataKey="mes"
                      tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                      tickLine={{ stroke: "hsl(var(--muted-foreground))" }}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis
                      tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                      tickLine={{ stroke: "hsl(var(--muted-foreground))" }}
                      tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                      width={80}
                    />
              <ChartTooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null;
                  const total = payload.reduce((sum, entry) => sum + (Number(entry.value) || 0), 0);
                  return (
                    <div className="rounded-lg border bg-background p-3 shadow-lg">
                      <div className="mb-2 font-semibold text-sm border-b pb-2">{label}</div>
                      <div className="grid gap-2 mb-2">
                        {payload
                          .filter((entry) => Number(entry.value) > 0)
                          .map((entry, index) => (
                            <div key={index} className="flex items-center justify-between gap-4">
                              <div className="flex items-center gap-2">
                                <div
                                  className="h-3 w-3 rounded-full"
                                  style={{ backgroundColor: entry.color }}
                                />
                                <span className="text-sm font-medium">{entry.name}</span>
                              </div>
                              <div className="text-right">
                                <span className="font-bold tabular-nums text-primary block">
                                  ${Number(entry.value).toLocaleString("es-CL")}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {total > 0 ? ((Number(entry.value) / total) * 100).toFixed(1) : 0}%
                                </span>
                              </div>
                            </div>
                          ))}
                      </div>
                      {total > 0 && (
                        <div className="pt-2 border-t">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-semibold">Total:</span>
                            <span className="font-bold text-lg text-primary">
                              ${total.toLocaleString("es-CL")}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }}
              />
              <Legend />
              {(() => {
                const clinicasDelGrafico = (facturacionMensual as any).topClinicas || topClinicasParaGrafico;
                const tieneOtros = facturacionMensual.some((d: any) => d["Otros"] > 0);
                const ultimaIndex = tieneOtros ? clinicasDelGrafico.length : clinicasDelGrafico.length - 1;
                
                return (
                  <>
                    {clinicasDelGrafico.map((clinica: string, index: number) => (
                      <Bar
                        key={clinica}
                        dataKey={clinica}
                        stackId="a"
                        fill={chartConfig[clinica]?.color || coloresClinicas[index % coloresClinicas.length]}
                        name={clinica}
                        radius={index === ultimaIndex && !tieneOtros ? [6, 6, 0, 0] : [0, 0, 0, 0]}
                      />
                    ))}
                    {tieneOtros && (
                      <Bar
                        dataKey="Otros"
                        stackId="a"
                        fill={chartConfig["Otros"]?.color || coloresClinicas[coloresClinicas.length - 1]}
                        name="Otras Clínicas"
                        radius={[6, 6, 0, 0]}
                      />
                    )}
                  </>
                );
              })()}
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
          </TabsContent>

          <TabsContent value="clinicas" className="mt-0">
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-1">Facturación por Clínica</h3>
                <p className="text-sm text-muted-foreground">
                  Top 10 instituciones con mayor facturación (desglose pagado vs pendiente)
                </p>
              </div>
              <ChartContainer config={chartConfig} className="h-[550px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={facturacionPorClinica}
                    layout="vertical"
                    margin={{ left: 120, right: 30, top: 20, bottom: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis
                      type="number"
                      tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                      tickLine={{ stroke: "hsl(var(--muted-foreground))" }}
                      tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                      width={80}
                    />
                    <YAxis
                      type="category"
                      dataKey="clinica"
                      tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                      tickLine={{ stroke: "hsl(var(--muted-foreground))" }}
                      width={120}
                    />
              <ChartTooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const data = payload[0].payload;
                  return (
                    <div className="rounded-lg border bg-background p-4 shadow-lg">
                      <div className="mb-3 font-bold text-base border-b pb-2">{data.clinica}</div>
                      <div className="grid gap-3">
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-sm text-muted-foreground">Total Facturado:</span>
                          <span className="font-bold tabular-nums text-lg text-primary">
                            ${Number(data.total).toLocaleString("es-CL")}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-4 bg-green-50 dark:bg-green-950/20 p-2 rounded">
                          <span className="text-sm font-medium text-green-700 dark:text-green-400">Pagada:</span>
                          <span className="font-bold tabular-nums text-green-700 dark:text-green-400">
                            ${Number(data.pagada).toLocaleString("es-CL")}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-4 bg-amber-50 dark:bg-amber-950/20 p-2 rounded">
                          <span className="text-sm font-medium text-amber-700 dark:text-amber-400">Pendiente:</span>
                          <span className="font-bold tabular-nums text-amber-700 dark:text-amber-400">
                            ${Number(data.pendiente).toLocaleString("es-CL")}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-4 pt-2 border-t">
                          <span className="text-sm text-muted-foreground">Prestaciones:</span>
                          <span className="font-semibold tabular-nums">{data.cantidad}</span>
                        </div>
                      </div>
                    </div>
                  );
                }}
              />
              <Legend />
              <Bar
                dataKey="pagada"
                fill={chartConfig.pagada.color}
                stackId="a"
                name="Pagada"
                radius={[0, 6, 6, 0]}
              />
              <Bar
                dataKey="pendiente"
                fill={chartConfig.pendiente.color}
                stackId="a"
                name="Pendiente"
                radius={[0, 6, 6, 0]}
              />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
          </TabsContent>

          <TabsContent value="tendencia" className="mt-0">
            {datosTendencia.length > 1 ? (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold mb-1">Tendencia de Facturación</h3>
                  <p className="text-sm text-muted-foreground">
                    Evolución histórica y proyección futura de tus ingresos
                  </p>
                </div>
                <ChartContainer config={chartConfig} className="h-[500px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={datosTendencia} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis
                        dataKey="mes"
                        tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                        tickLine={{ stroke: "hsl(var(--muted-foreground))" }}
                        angle={-45}
                        textAnchor="end"
                        height={80}
                      />
                      <YAxis
                        tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                        tickLine={{ stroke: "hsl(var(--muted-foreground))" }}
                        tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                        width={80}
                      />
                <ChartTooltip
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null;
                    return (
                      <div className="rounded-lg border bg-background p-3 shadow-lg">
                        <div className="mb-2 font-semibold text-sm">{label}</div>
                        <div className="grid gap-2">
                          {payload.map((entry, index) => (
                            <div key={index} className="flex items-center justify-between gap-4">
                              <div className="flex items-center gap-2">
                                <div
                                  className="h-3 w-3 rounded-full"
                                  style={{ backgroundColor: entry.color }}
                                />
                                <span className="text-sm font-medium">{entry.name}</span>
                              </div>
                              <span className="font-bold tabular-nums text-primary">
                                ${Number(entry.value).toLocaleString("es-CL")}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  }}
                />
                <Legend />
                      <Line
                        type="monotone"
                        dataKey="historica"
                        stroke="hsl(221 83% 53%)"
                        strokeWidth={3}
                        dot={{ fill: "hsl(221 83% 53%)", r: 5 }}
                        name="Histórica"
                      />
                      <Line
                        type="monotone"
                        dataKey="proyectada"
                        stroke="hsl(159 61% 51%)"
                        strokeWidth={3}
                        strokeDasharray="5 5"
                        dot={{ fill: "hsl(159 61% 51%)", r: 5 }}
                        name="Proyectada"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <BarChart3 className="h-16 w-16 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  Se necesitan al menos 2 meses de datos para mostrar la tendencia
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

