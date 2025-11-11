import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Legend, PieChart, Pie, Cell } from "recharts";
import { format, startOfMonth, endOfMonth, eachMonthOfInterval, subMonths, addMonths } from "date-fns";
import { es } from "date-fns/locale/es";
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Calculator, 
  ArrowUpCircle, 
  ArrowDownCircle,
  FileText,
  Receipt,
  PieChart as PieChartIcon
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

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

interface FinanzasTabProps {
  prestaciones: Prestacion[];
}

interface Egreso {
  id: string;
  fecha: string;
  categoria: string;
  descripcion: string;
  monto: number;
  tipo: "gasto" | "impuesto" | "inversion";
}

const COLORS = {
  primary: "hsl(var(--primary))",
  secondary: "hsl(var(--secondary))",
  success: "hsl(var(--success))",
  warning: "hsl(var(--warning))",
  muted: "hsl(var(--muted-foreground))",
};

const chartConfig = {
  ingresos: {
    label: "Ingresos",
    color: COLORS.success,
  },
  egresos: {
    label: "Egresos",
    color: COLORS.warning,
  },
  flujo: {
    label: "Flujo de Caja",
    color: COLORS.primary,
  },
  impuestos: {
    label: "Impuestos",
    color: "#ef4444",
  },
};

export const FinanzasTab = ({ prestaciones }: FinanzasTabProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [periodoFiltro, setPeriodoFiltro] = useState<string>("year");
  const [egresos, setEgresos] = useState<Egreso[]>([]);
  const [showAddEgreso, setShowAddEgreso] = useState(false);
  const [newEgreso, setNewEgreso] = useState({
    fecha: new Date().toISOString().split("T")[0],
    categoria: "",
    descripcion: "",
    monto: "",
    tipo: "gasto" as "gasto" | "impuesto" | "inversion",
  });

  // Cargar egresos desde localStorage (en producción debería ser desde Supabase)
  useMemo(() => {
    if (user) {
      const stored = localStorage.getItem(`egresos_${user.id}`);
      if (stored) {
        try {
          setEgresos(JSON.parse(stored));
        } catch (e) {
          console.error("Error loading egresos:", e);
        }
      }
    }
  }, [user]);

  // Guardar egresos en localStorage
  const saveEgresos = (newEgresos: Egreso[]) => {
    if (user) {
      localStorage.setItem(`egresos_${user.id}`, JSON.stringify(newEgresos));
      setEgresos(newEgresos);
    }
  };

  // Calcular ingresos desde prestaciones pagadas
  const ingresos = useMemo(() => {
    const now = new Date();
    let prestacionesFiltradas = prestaciones.filter((p) => p.estado === "pagada");

    if (periodoFiltro === "month") {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      prestacionesFiltradas = prestacionesFiltradas.filter(
        (p) => new Date(p.fecha) >= startOfMonth
      );
    } else if (periodoFiltro === "year") {
      const startOfYear = new Date(now.getFullYear(), 0, 1);
      prestacionesFiltradas = prestacionesFiltradas.filter(
        (p) => new Date(p.fecha) >= startOfYear
      );
    }

    return prestacionesFiltradas.reduce((sum, p) => sum + Number(p.monto), 0);
  }, [prestaciones, periodoFiltro]);

  // Calcular egresos filtrados
  const egresosFiltrados = useMemo(() => {
    const now = new Date();
    let filtrados = egresos;

    if (periodoFiltro === "month") {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      filtrados = filtrados.filter((e) => new Date(e.fecha) >= startOfMonth);
    } else if (periodoFiltro === "year") {
      const startOfYear = new Date(now.getFullYear(), 0, 1);
      filtrados = filtrados.filter((e) => new Date(e.fecha) >= startOfYear);
    }

    return filtrados;
  }, [egresos, periodoFiltro]);

  // Calcular totales
  const totalEgresos = useMemo(() => {
    return egresosFiltrados.reduce((sum, e) => sum + Number(e.monto), 0);
  }, [egresosFiltrados]);

  const totalImpuestos = useMemo(() => {
    return egresosFiltrados
      .filter((e) => e.tipo === "impuesto")
      .reduce((sum, e) => sum + Number(e.monto), 0);
  }, [egresosFiltrados]);

  const flujoCaja = ingresos - totalEgresos;
  const margenBruto = ingresos > 0 ? ((flujoCaja / ingresos) * 100).toFixed(1) : "0";

  // Calcular impuestos estimados (19% IVA sobre ingresos si aplica, más otros impuestos)
  const impuestosEstimados = useMemo(() => {
    // En Chile, profesionales de la salud generalmente no pagan IVA, pero sí otros impuestos
    // Estimación: 10.5% de impuestos sobre ingresos (aproximado para profesionales independientes)
    const tasaImpuestos = 0.105;
    return ingresos * tasaImpuestos;
  }, [ingresos]);

  // Datos para gráfico de flujo de caja mensual
  const datosFlujoCaja = useMemo(() => {
    const now = new Date();
    let startDate: Date;
    let endDate: Date = now;

    if (periodoFiltro === "month") {
      startDate = startOfMonth(now);
      endDate = endDate;
    } else if (periodoFiltro === "year") {
      startDate = new Date(now.getFullYear(), 0, 1);
    } else {
      startDate = subMonths(now, 12);
    }

    const meses = eachMonthOfInterval({ start: startDate, end: endDate });
    const datos = meses.map((mes) => {
      const mesKey = format(mes, "yyyy-MM");
      const mesLabel = format(mes, "MMM yyyy", { locale: es });

      // Ingresos del mes
      const ingresosMes = prestaciones
        .filter((p) => {
          if (p.estado !== "pagada") return false;
          const fechaPrestacion = new Date(p.fecha);
          return format(fechaPrestacion, "yyyy-MM") === mesKey;
        })
        .reduce((sum, p) => sum + Number(p.monto), 0);

      // Egresos del mes
      const egresosMes = egresos
        .filter((e) => format(new Date(e.fecha), "yyyy-MM") === mesKey)
        .reduce((sum, e) => sum + Number(e.monto), 0);

      return {
        mes: mesLabel,
        ingresos: ingresosMes,
        egresos: egresosMes,
        flujo: ingresosMes - egresosMes,
      };
    });

    return datos;
  }, [prestaciones, egresos, periodoFiltro]);

  // Datos para gráfico de ingresos vs egresos
  const datosIngresosEgresos = useMemo(() => {
    return datosFlujoCaja.map((d) => ({
      mes: d.mes,
      "Ingresos": d.ingresos,
      "Egresos": d.egresos,
    }));
  }, [datosFlujoCaja]);

  // Datos para gráfico de impuestos
  const datosImpuestos = useMemo(() => {
    const categorias = ["IVA Estimado", "Impuestos Directos", "Otros"];
    const valores = [
      totalImpuestos * 0.4, // Estimación
      totalImpuestos * 0.5,
      totalImpuestos * 0.1,
    ];

    return categorias.map((cat, idx) => ({
      name: cat,
      value: valores[idx],
    }));
  }, [totalImpuestos]);

  const handleAddEgreso = () => {
    if (!newEgreso.categoria || !newEgreso.descripcion || !newEgreso.monto) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Por favor completa todos los campos.",
      });
      return;
    }

    const egreso: Egreso = {
      id: Date.now().toString(),
      fecha: newEgreso.fecha,
      categoria: newEgreso.categoria,
      descripcion: newEgreso.descripcion,
      monto: Number(newEgreso.monto),
      tipo: newEgreso.tipo,
    };

    saveEgresos([...egresos, egreso]);
    setShowAddEgreso(false);
    setNewEgreso({
      fecha: new Date().toISOString().split("T")[0],
      categoria: "",
      descripcion: "",
      monto: "",
      tipo: "gasto",
    });

    toast({
      title: "Egreso agregado",
      description: "El egreso se ha registrado correctamente.",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold">Finanzas y Contabilidad</h2>
          <p className="text-muted-foreground">
            Gestiona tus ingresos, egresos, flujo de caja e impuestos
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={periodoFiltro} onValueChange={setPeriodoFiltro}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="month">Este mes</SelectItem>
              <SelectItem value="year">Este año</SelectItem>
              <SelectItem value="all">Todo el tiempo</SelectItem>
            </SelectContent>
          </Select>
          <Dialog open={showAddEgreso} onOpenChange={setShowAddEgreso}>
            <DialogTrigger asChild>
              <Button>
                <ArrowDownCircle className="h-4 w-4 mr-2" />
                Agregar Egreso
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Agregar Egreso</DialogTitle>
                <DialogDescription>
                  Registra un gasto, impuesto o inversión
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Fecha</Label>
                  <Input
                    type="date"
                    value={newEgreso.fecha}
                    onChange={(e) => setNewEgreso({ ...newEgreso, fecha: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Tipo</Label>
                  <Select
                    value={newEgreso.tipo}
                    onValueChange={(value: "gasto" | "impuesto" | "inversion") =>
                      setNewEgreso({ ...newEgreso, tipo: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gasto">Gasto</SelectItem>
                      <SelectItem value="impuesto">Impuesto</SelectItem>
                      <SelectItem value="inversion">Inversión</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Categoría</Label>
                  <Input
                    placeholder="Ej: Materiales, Servicios, etc."
                    value={newEgreso.categoria}
                    onChange={(e) => setNewEgreso({ ...newEgreso, categoria: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Descripción</Label>
                  <Input
                    placeholder="Descripción del egreso"
                    value={newEgreso.descripcion}
                    onChange={(e) => setNewEgreso({ ...newEgreso, descripcion: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Monto (CLP)</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={newEgreso.monto}
                    onChange={(e) => setNewEgreso({ ...newEgreso, monto: e.target.value })}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowAddEgreso(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleAddEgreso}>Agregar</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Cards de Resumen */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Ingresos</CardTitle>
            <ArrowUpCircle className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">
              ${ingresos.toLocaleString("es-CL")}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {periodoFiltro === "month" ? "Este mes" : periodoFiltro === "year" ? "Este año" : "Todo el tiempo"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Egresos</CardTitle>
            <ArrowDownCircle className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">
              ${totalEgresos.toLocaleString("es-CL")}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {egresosFiltrados.length} registros
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Flujo de Caja</CardTitle>
            <TrendingUp className={`h-4 w-4 ${flujoCaja >= 0 ? "text-success" : "text-destructive"}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${flujoCaja >= 0 ? "text-success" : "text-destructive"}`}>
              ${flujoCaja.toLocaleString("es-CL")}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Margen: {margenBruto}%
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Impuestos</CardTitle>
            <Receipt className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              ${(totalImpuestos + impuestosEstimados).toLocaleString("es-CL")}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Registrados + Estimados
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos */}
      <Tabs defaultValue="flujo" className="space-y-4">
        <TabsList>
          <TabsTrigger value="flujo">Flujo de Caja</TabsTrigger>
          <TabsTrigger value="ingresos-egresos">Ingresos vs Egresos</TabsTrigger>
          <TabsTrigger value="impuestos">Impuestos</TabsTrigger>
        </TabsList>

        <TabsContent value="flujo" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Flujo de Caja Mensual</CardTitle>
              <CardDescription>
                Evolución de ingresos, egresos y flujo neto por mes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[400px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={datosFlujoCaja} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorIngresos" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={COLORS.success} stopOpacity={0.8} />
                        <stop offset="95%" stopColor={COLORS.success} stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorEgresos" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={COLORS.warning} stopOpacity={0.8} />
                        <stop offset="95%" stopColor={COLORS.warning} stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorFlujo" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.8} />
                        <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis
                      dataKey="mes"
                      tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis
                      tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                      tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="ingresos"
                      stroke={COLORS.success}
                      fillOpacity={1}
                      fill="url(#colorIngresos)"
                      name="Ingresos"
                    />
                    <Area
                      type="monotone"
                      dataKey="egresos"
                      stroke={COLORS.warning}
                      fillOpacity={1}
                      fill="url(#colorEgresos)"
                      name="Egresos"
                    />
                    <Area
                      type="monotone"
                      dataKey="flujo"
                      stroke={COLORS.primary}
                      fillOpacity={1}
                      fill="url(#colorFlujo)"
                      name="Flujo Neto"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ingresos-egresos" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Ingresos vs Egresos</CardTitle>
              <CardDescription>
                Comparación mensual de ingresos y egresos
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[400px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={datosIngresosEgresos} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis
                      dataKey="mes"
                      tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis
                      tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                      tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Legend />
                    <Bar dataKey="Ingresos" fill={COLORS.success} name="Ingresos" />
                    <Bar dataKey="Egresos" fill={COLORS.warning} name="Egresos" />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="impuestos" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Distribución de Impuestos</CardTitle>
                <CardDescription>
                  Desglose de impuestos por categoría
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={chartConfig} className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={datosImpuestos}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {datosImpuestos.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={[COLORS.primary, COLORS.warning, COLORS.secondary][index]} />
                        ))}
                      </Pie>
                      <ChartTooltip content={<ChartTooltipContent />} />
                    </PieChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Resumen de Impuestos</CardTitle>
                <CardDescription>
                  Detalle de impuestos estimados y registrados
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Impuestos Registrados</span>
                  <span className="text-lg font-semibold">${totalImpuestos.toLocaleString("es-CL")}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Impuestos Estimados (10.5%)</span>
                  <span className="text-lg font-semibold">${impuestosEstimados.toLocaleString("es-CL")}</span>
                </div>
                <div className="pt-4 border-t">
                  <div className="flex justify-between items-center">
                    <span className="text-base font-semibold">Total Impuestos</span>
                    <span className="text-xl font-bold text-destructive">
                      ${(totalImpuestos + impuestosEstimados).toLocaleString("es-CL")}
                    </span>
                  </div>
                </div>
                <div className="pt-2">
                  <p className="text-xs text-muted-foreground">
                    * Los impuestos estimados son una aproximación basada en ingresos. Consulta con tu contador para cálculos precisos.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Lista de Egresos */}
      <Card>
        <CardHeader>
          <CardTitle>Registro de Egresos</CardTitle>
          <CardDescription>
            Lista de todos tus gastos, impuestos e inversiones
          </CardDescription>
        </CardHeader>
        <CardContent>
          {egresosFiltrados.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No hay egresos registrados. Agrega tu primer egreso para comenzar.
            </div>
          ) : (
            <div className="space-y-2">
              {egresosFiltrados.map((egreso) => (
                <div
                  key={egreso.id}
                  className="flex items-center justify-between p-3 rounded-lg border bg-muted/50"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{egreso.categoria}</span>
                      <span className="text-xs px-2 py-1 rounded bg-muted">
                        {egreso.tipo}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{egreso.descripcion}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {format(new Date(egreso.fecha), "dd/MM/yyyy", { locale: es })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-warning">
                      ${egreso.monto.toLocaleString("es-CL")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

