import { useState, useMemo, useEffect } from "react";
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
import { ScrollArea } from "@/components/ui/scroll-area";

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
  const [periodoFiltro, setPeriodoFiltro] = useState<string>("all");
  const [egresos, setEgresos] = useState<Egreso[]>([]);
  const [showAddEgreso, setShowAddEgreso] = useState(false);
  const [newEgreso, setNewEgreso] = useState({
    fecha: new Date().toISOString().split("T")[0],
    categoria: "",
    descripcion: "",
    monto: "",
    tipo: "gasto" as "gasto" | "impuesto" | "inversion",
  });
  const [datosSII, setDatosSII] = useState<{
    facturasEmitidas?: any[];
    facturasRecibidas?: any[];
    boletasEmitidas?: any[];
    boletasRecibidas?: any[];
  } | null>(null);

  // Cargar datos del SII sincronizados
  useEffect(() => {
    const cargarDatosSII = () => {
      if (user) {
        const stored = localStorage.getItem(`sii_sync_data_${user.id}`);
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            console.log("📥 FinanzasTab: Cargando datos del SII desde localStorage:", {
              facturasEmitidas: parsed.facturasEmitidas?.length || 0,
              facturasRecibidas: parsed.facturasRecibidas?.length || 0,
              boletasEmitidas: parsed.boletasEmitidas?.length || 0,
              boletasRecibidas: parsed.boletasRecibidas?.length || 0,
            });
            
            setDatosSII({
              facturasEmitidas: parsed.facturasEmitidas || [],
              facturasRecibidas: parsed.facturasRecibidas || [],
              boletasEmitidas: parsed.boletasEmitidas || [],
              boletasRecibidas: parsed.boletasRecibidas || [],
            });
            
            console.log("✅ FinanzasTab: Datos del SII cargados correctamente");
          } catch (e) {
            console.error("❌ FinanzasTab: Error loading SII data:", e);
          }
        } else {
          console.log("⚠️ FinanzasTab: No hay datos del SII en localStorage");
        }
      }
    };

    // Cargar inmediatamente
    cargarDatosSII();

    // Recargar cada 2 segundos para detectar cambios después de sincronizar
    const interval = setInterval(cargarDatosSII, 2000);

    return () => clearInterval(interval);
  }, [user]);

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

  // Calcular ingresos desde prestaciones pagadas + facturas/boletas emitidas del SII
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

    const ingresosPrestaciones = prestacionesFiltradas.reduce((sum, p) => sum + Number(p.monto), 0);

    // Sumar facturas y boletas emitidas del SII
    let ingresosSII = 0;
    if (datosSII) {
      const parseAmount = (amount: string | number | undefined): number => {
        if (!amount) return 0;
        if (typeof amount === 'number') return amount;
        // Remover puntos, espacios y convertir a número
        const cleaned = String(amount).replace(/[.\s]/g, '').replace(',', '.');
        return parseFloat(cleaned) || 0;
      };

      const parseDate = (dateStr: string | undefined): Date | null => {
        if (!dateStr) return null;
        const date = new Date(dateStr);
        return isNaN(date.getTime()) ? null : date;
      };

      const filterByPeriod = (date: Date | null): boolean => {
        if (!date) return false;
        if (periodoFiltro === "month") {
          const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
          return date >= startOfMonth;
        } else if (periodoFiltro === "year") {
          const startOfYear = new Date(now.getFullYear(), 0, 1);
          return date >= startOfYear;
        }
        return true; // "all"
      };

      // Facturas emitidas
      if (datosSII.facturasEmitidas) {
        ingresosSII += datosSII.facturasEmitidas
          .filter(f => filterByPeriod(parseDate(f.fecha || f.Fecha)))
          .reduce((sum, f) => sum + parseAmount(f.total || f.Total), 0);
      }

      // Boletas emitidas
      if (datosSII.boletasEmitidas) {
        ingresosSII += datosSII.boletasEmitidas
          .filter(b => filterByPeriod(parseDate(b.fecha || b.Fecha)))
          .reduce((sum, b) => sum + parseAmount(b.total || b.Total), 0);
      }
    }

    return ingresosPrestaciones + ingresosSII;
  }, [prestaciones, periodoFiltro, datosSII]);

  // Calcular egresos filtrados (incluyendo facturas/boletas recibidas del SII)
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

    // Agregar facturas y boletas recibidas del SII como egresos
    const egresosSII: Egreso[] = [];
    if (datosSII) {
      const parseAmount = (amount: string | number | undefined): number => {
        if (!amount) return 0;
        if (typeof amount === 'number') return amount;
        const cleaned = String(amount).replace(/[.\s]/g, '').replace(',', '.');
        return parseFloat(cleaned) || 0;
      };

      const parseDate = (dateStr: string | undefined): Date | null => {
        if (!dateStr) return null;
        const date = new Date(dateStr);
        return isNaN(date.getTime()) ? null : date;
      };

      const filterByPeriod = (date: Date | null): boolean => {
        // Si no hay fecha, incluir siempre (para datos del SII que pueden no tener fecha exacta)
        if (!date) return true;
        
        if (periodoFiltro === "month") {
          const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
          return date >= startOfMonth;
        } else if (periodoFiltro === "year") {
          const startOfYear = new Date(now.getFullYear(), 0, 1);
          return date >= startOfYear;
        }
        // "all" incluye todo
        return true;
      };

      // Facturas recibidas
      if (datosSII.facturasRecibidas && datosSII.facturasRecibidas.length > 0) {
        console.log(`📦 FinanzasTab: Procesando ${datosSII.facturasRecibidas.length} facturas recibidas del SII`);
        datosSII.facturasRecibidas.forEach((f, idx) => {
          let fecha = parseDate(f.fecha || f.Fecha);
          
          // Si no hay fecha, usar la fecha actual o una fecha reciente
          if (!fecha) {
            fecha = new Date(); // Usar fecha actual si no hay fecha
            console.log(`⚠️ Factura recibida ${idx} sin fecha, usando fecha actual`);
          }
          
          // Agregar si pasa el filtro (filterByPeriod ya maneja 'all' y fechas null)
          if (filterByPeriod(fecha)) {
            const descripcion = f.tipo_documento || 
                               f.razon_social || 
                               f['Razón Social'] || 
                               `Factura ${f.folio || f.Folio || idx + 1}`;
            const cantidad = f.cantidad ? ` (${f.cantidad} documentos)` : '';
            const monto = parseAmount(f.total || f.Total);
            
            console.log(`✅ Agregando factura recibida ${idx}: ${descripcion} - $${monto.toLocaleString('es-CL')}`);
            
            egresosSII.push({
              id: `sii_factura_recibida_${idx}`,
              fecha: fecha.toISOString().split('T')[0],
              categoria: 'Factura Recibida',
              descripcion: `${descripcion}${cantidad}`,
              monto: monto,
              tipo: 'gasto',
            });
          } else {
            console.log(`⏭️ Factura recibida ${idx} fuera del período filtrado`);
          }
        });
        console.log(`✅ Total facturas recibidas agregadas a egresos: ${egresosSII.filter(e => e.id.startsWith('sii_factura_recibida')).length}`);
      }

      // Boletas recibidas
      if (datosSII.boletasRecibidas && datosSII.boletasRecibidas.length > 0) {
        console.log(`📦 FinanzasTab: Procesando ${datosSII.boletasRecibidas.length} boletas recibidas del SII`);
        datosSII.boletasRecibidas.forEach((b, idx) => {
          let fecha = parseDate(b.fecha || b.Fecha);
          
          // Si no hay fecha, usar la fecha actual
          if (!fecha) {
            fecha = new Date();
            console.log(`⚠️ Boleta recibida ${idx} sin fecha, usando fecha actual`);
          }
          
          // Agregar si pasa el filtro (filterByPeriod ya maneja 'all' y fechas null)
          if (filterByPeriod(fecha)) {
            const descripcion = b.tipo_documento || 
                               b.descripcion || 
                               b.Descripción || 
                               b.servicio || 
                               `Boleta ${b.folio || b.Folio || idx + 1}`;
            const cantidad = b.cantidad ? ` (${b.cantidad} documentos)` : '';
            const monto = parseAmount(b.total || b.Total);
            
            console.log(`✅ Agregando boleta recibida ${idx}: ${descripcion} - $${monto.toLocaleString('es-CL')}`);
            
            egresosSII.push({
              id: `sii_boleta_recibida_${idx}`,
              fecha: fecha.toISOString().split('T')[0],
              categoria: 'Boleta Recibida',
              descripcion: `${descripcion}${cantidad}`,
              monto: monto,
              tipo: 'gasto',
            });
          } else {
            console.log(`⏭️ Boleta recibida ${idx} fuera del período filtrado`);
          }
        });
      }
    }

    const totalEgresos = [...filtrados, ...egresosSII];
    console.log(`📊 FinanzasTab: Total egresos calculados: ${totalEgresos.length} (${filtrados.length} manuales + ${egresosSII.length} del SII)`);
    return totalEgresos;
  }, [egresos, periodoFiltro, datosSII]);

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

  // Datos para gráficos de RCV (Registro de Compras y Ventas)
  const datosRCVMensual = useMemo(() => {
    if (!datosSII) return [];
    
    const parseAmount = (amount: string | number | undefined): number => {
      if (!amount) return 0;
      if (typeof amount === 'number') return amount;
      const cleaned = String(amount).replace(/[.\s]/g, '').replace(',', '.');
      return parseFloat(cleaned) || 0;
    };

    const parseDate = (dateStr: string | undefined): Date | null => {
      if (!dateStr) return null;
      const date = new Date(dateStr);
      return isNaN(date.getTime()) ? null : date;
    };

    // Obtener los últimos 3 meses
    const ahora = new Date();
    const meses: Array<{ mes: number; año: number; mesKey: string; mesLabel: string }> = [];
    for (let i = 0; i < 3; i++) {
      const fecha = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1);
      const mesKey = format(fecha, "yyyy-MM");
      const mesLabel = format(fecha, "MMM yyyy", { locale: es });
      meses.push({
        mes: fecha.getMonth() + 1,
        año: fecha.getFullYear(),
        mesKey,
        mesLabel,
      });
    }

    return meses.map(({ mesKey, mesLabel }) => {
      // Ventas (Emitidas): Facturas + Boletas emitidas
      let ventas = 0;
      if (datosSII.facturasEmitidas) {
        ventas += datosSII.facturasEmitidas
          .filter(f => {
            const fecha = parseDate(f.fecha || f.Fecha);
            return fecha && format(fecha, "yyyy-MM") === mesKey;
          })
          .reduce((sum, f) => sum + parseAmount(f.total || f.Total), 0);
      }
      if (datosSII.boletasEmitidas) {
        ventas += datosSII.boletasEmitidas
          .filter(b => {
            const fecha = parseDate(b.fecha || b.Fecha);
            return fecha && format(fecha, "yyyy-MM") === mesKey;
          })
          .reduce((sum, b) => sum + parseAmount(b.total || b.Total), 0);
      }

      // Compras (Recibidas): Facturas + Boletas recibidas
      let compras = 0;
      if (datosSII.facturasRecibidas) {
        compras += datosSII.facturasRecibidas
          .filter(f => {
            const fecha = parseDate(f.fecha || f.Fecha);
            return fecha && format(fecha, "yyyy-MM") === mesKey;
          })
          .reduce((sum, f) => sum + parseAmount(f.total || f.Total), 0);
      }
      if (datosSII.boletasRecibidas) {
        compras += datosSII.boletasRecibidas
          .filter(b => {
            const fecha = parseDate(b.fecha || b.Fecha);
            return fecha && format(fecha, "yyyy-MM") === mesKey;
          })
          .reduce((sum, b) => sum + parseAmount(b.total || b.Total), 0);
      }

      return {
        mes: mesLabel,
        "Ventas (Emitidas)": ventas,
        "Compras (Recibidas)": compras,
      };
    }).reverse(); // Ordenar cronológicamente
  }, [datosSII]);

  // Datos para distribución de ventas (por tipo de documento)
  const datosDistribucionVentas = useMemo(() => {
    if (!datosSII) return [];
    
    const parseAmount = (amount: string | number | undefined): number => {
      if (!amount) return 0;
      if (typeof amount === 'number') return amount;
      const cleaned = String(amount).replace(/[.\s]/g, '').replace(',', '.');
      return parseFloat(cleaned) || 0;
    };

    const distribucion: Record<string, number> = {};

    // Facturas emitidas
    if (datosSII.facturasEmitidas) {
      datosSII.facturasEmitidas.forEach(f => {
        const tipo = f.tipo_documento || 'Factura';
        const monto = parseAmount(f.total || f.Total);
        distribucion[tipo] = (distribucion[tipo] || 0) + monto;
      });
    }

    // Boletas emitidas
    if (datosSII.boletasEmitidas) {
      datosSII.boletasEmitidas.forEach(b => {
        const tipo = b.tipo_documento || 'Boleta';
        const monto = parseAmount(b.total || b.Total);
        distribucion[tipo] = (distribucion[tipo] || 0) + monto;
      });
    }

    return Object.entries(distribucion).map(([name, value]) => ({
      name: name.length > 20 ? name.substring(0, 20) + '...' : name,
      value,
    }));
  }, [datosSII]);

  // Datos para distribución de compras (por tipo de documento)
  const datosDistribucionCompras = useMemo(() => {
    if (!datosSII) return [];
    
    const parseAmount = (amount: string | number | undefined): number => {
      if (!amount) return 0;
      if (typeof amount === 'number') return amount;
      const cleaned = String(amount).replace(/[.\s]/g, '').replace(',', '.');
      return parseFloat(cleaned) || 0;
    };

    const distribucion: Record<string, number> = {};

    // Facturas recibidas
    if (datosSII.facturasRecibidas) {
      datosSII.facturasRecibidas.forEach(f => {
        const tipo = f.tipo_documento || 'Factura';
        const monto = parseAmount(f.total || f.Total);
        distribucion[tipo] = (distribucion[tipo] || 0) + monto;
      });
    }

    // Boletas recibidas
    if (datosSII.boletasRecibidas) {
      datosSII.boletasRecibidas.forEach(b => {
        const tipo = b.tipo_documento || 'Boleta';
        const monto = parseAmount(b.total || b.Total);
        distribucion[tipo] = (distribucion[tipo] || 0) + monto;
      });
    }

    return Object.entries(distribucion).map(([name, value]) => ({
      name: name.length > 20 ? name.substring(0, 20) + '...' : name,
      value,
    }));
  }, [datosSII]);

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

      // Ingresos del mes (prestaciones + facturas/boletas emitidas del SII)
      const ingresosMes = prestaciones
        .filter((p) => {
          if (p.estado !== "pagada") return false;
          const fechaPrestacion = new Date(p.fecha);
          return format(fechaPrestacion, "yyyy-MM") === mesKey;
        })
        .reduce((sum, p) => sum + Number(p.monto), 0);

      // Sumar ingresos del SII del mes
      let ingresosSIIDelMes = 0;
      if (datosSII) {
        const parseAmount = (amount: string | number | undefined): number => {
          if (!amount) return 0;
          if (typeof amount === 'number') return amount;
          const cleaned = String(amount).replace(/[.\s]/g, '').replace(',', '.');
          return parseFloat(cleaned) || 0;
        };

        const parseDate = (dateStr: string | undefined): Date | null => {
          if (!dateStr) return null;
          const date = new Date(dateStr);
          return isNaN(date.getTime()) ? null : date;
        };

        // Facturas emitidas del mes
        if (datosSII.facturasEmitidas) {
          ingresosSIIDelMes += datosSII.facturasEmitidas
            .filter(f => {
              const fecha = parseDate(f.fecha || f.Fecha);
              return fecha && format(fecha, "yyyy-MM") === mesKey;
            })
            .reduce((sum, f) => sum + parseAmount(f.total || f.Total), 0);
        }

        // Boletas emitidas del mes
        if (datosSII.boletasEmitidas) {
          ingresosSIIDelMes += datosSII.boletasEmitidas
            .filter(b => {
              const fecha = parseDate(b.fecha || b.Fecha);
              return fecha && format(fecha, "yyyy-MM") === mesKey;
            })
            .reduce((sum, b) => sum + parseAmount(b.total || b.Total), 0);
        }
      }

      // Egresos del mes (egresos manuales + facturas/boletas recibidas del SII)
      const egresosMes = egresos
        .filter((e) => format(new Date(e.fecha), "yyyy-MM") === mesKey)
        .reduce((sum, e) => sum + Number(e.monto), 0);

      // Sumar egresos del SII del mes
      let egresosSIIDelMes = 0;
      if (datosSII) {
        const parseAmount = (amount: string | number | undefined): number => {
          if (!amount) return 0;
          if (typeof amount === 'number') return amount;
          const cleaned = String(amount).replace(/[.\s]/g, '').replace(',', '.');
          return parseFloat(cleaned) || 0;
        };

        const parseDate = (dateStr: string | undefined): Date | null => {
          if (!dateStr) return null;
          const date = new Date(dateStr);
          return isNaN(date.getTime()) ? null : date;
        };

        // Facturas recibidas del mes
        if (datosSII.facturasRecibidas) {
          egresosSIIDelMes += datosSII.facturasRecibidas
            .filter(f => {
              const fecha = parseDate(f.fecha || f.Fecha);
              return fecha && format(fecha, "yyyy-MM") === mesKey;
            })
            .reduce((sum, f) => sum + parseAmount(f.total || f.Total), 0);
        }

        // Boletas recibidas del mes
        if (datosSII.boletasRecibidas) {
          egresosSIIDelMes += datosSII.boletasRecibidas
            .filter(b => {
              const fecha = parseDate(b.fecha || b.Fecha);
              return fecha && format(fecha, "yyyy-MM") === mesKey;
            })
            .reduce((sum, b) => sum + parseAmount(b.total || b.Total), 0);
        }
      }

      return {
        mes: mesLabel,
        ingresos: ingresosMes + ingresosSIIDelMes,
        egresos: egresosMes + egresosSIIDelMes,
        flujo: (ingresosMes + ingresosSIIDelMes) - (egresosMes + egresosSIIDelMes),
      };
    });

    return datos;
  }, [prestaciones, egresos, periodoFiltro, datosSII]);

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
          {datosSII && (datosSII.facturasEmitidas?.length || datosSII.facturasRecibidas?.length || datosSII.boletasEmitidas?.length || datosSII.boletasRecibidas?.length) && (
            <TabsTrigger value="rcv">Registro Compras y Ventas</TabsTrigger>
          )}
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

        {/* Tab de Registro de Compras y Ventas (RCV) */}
        {datosSII && (datosSII.facturasEmitidas?.length || datosSII.facturasRecibidas?.length || datosSII.boletasEmitidas?.length || datosSII.boletasRecibidas?.length) && (
          <TabsContent value="rcv" className="space-y-4">
            {/* Gráfico: Emitidas vs Recibidas por Mes */}
            <Card>
              <CardHeader>
                <CardTitle>Compras vs Ventas por Mes</CardTitle>
                <CardDescription>
                  Comparación mensual de documentos emitidos (ventas) y recibidos (compras)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={chartConfig} className="h-[400px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={datosRCVMensual} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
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
                      <Bar dataKey="Ventas (Emitidas)" fill={COLORS.success} name="Ventas (Emitidas)" />
                      <Bar dataKey="Compras (Recibidas)" fill={COLORS.warning} name="Compras (Recibidas)" />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>

            {/* Gráfico: Distribución por Tipo de Documento */}
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Distribución de Ventas</CardTitle>
                  <CardDescription>
                    Facturas y boletas emitidas por tipo
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={chartConfig} className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={datosDistribucionVentas}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {datosDistribucionVentas.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={[COLORS.success, "#22c55e", "#16a34a"][index % 3]} />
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
                  <CardTitle>Distribución de Compras</CardTitle>
                  <CardDescription>
                    Facturas y boletas recibidas por tipo
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={chartConfig} className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={datosDistribucionCompras}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {datosDistribucionCompras.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={[COLORS.warning, "#f59e0b", "#d97706"][index % 3]} />
                          ))}
                        </Pie>
                        <ChartTooltip content={<ChartTooltipContent />} />
                      </PieChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </CardContent>
              </Card>
            </div>

            {/* Gráfico: Tendencia de Compras vs Ventas */}
            <Card>
              <CardHeader>
                <CardTitle>Tendencia de Compras vs Ventas</CardTitle>
                <CardDescription>
                  Evolución temporal de compras y ventas
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={chartConfig} className="h-[400px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={datosRCVMensual} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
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
                      <Line
                        type="monotone"
                        dataKey="Ventas (Emitidas)"
                        stroke={COLORS.success}
                        strokeWidth={2}
                        name="Ventas (Emitidas)"
                      />
                      <Line
                        type="monotone"
                        dataKey="Compras (Recibidas)"
                        stroke={COLORS.warning}
                        strokeWidth={2}
                        name="Compras (Recibidas)"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>

      {/* Registro de Ingresos del SII */}
      {(datosSII?.facturasEmitidas && datosSII.facturasEmitidas.length > 0) ||
       (datosSII?.boletasEmitidas && datosSII.boletasEmitidas.length > 0) ? (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <ArrowUpCircle className="h-5 w-5 text-success" />
              <CardTitle>Ingresos del SII (Facturas y Boletas Emitidas)</CardTitle>
            </div>
            <CardDescription>
              Documentos emitidos sincronizados desde el SII
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px]">
              <div className="space-y-2">
                {/* Facturas Emitidas */}
                {datosSII.facturasEmitidas && datosSII.facturasEmitidas.map((factura: any, idx: number) => {
                  const parseAmount = (amount: string | number | undefined): number => {
                    if (!amount) return 0;
                    if (typeof amount === 'number') return amount;
                    const cleaned = String(amount).replace(/[.\s]/g, '').replace(',', '.');
                    return parseFloat(cleaned) || 0;
                  };
                  const monto = parseAmount(factura.total || factura.Total);
                  const fecha = factura.Fecha || (factura.fecha ? new Date(factura.fecha).toLocaleDateString('es-CL') : 'Sin fecha');
                  return (
                    <div key={`factura_emitida_${idx}`} className="flex items-center justify-between p-3 rounded-lg border bg-muted/50">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-success" />
                          <span className="font-semibold">{factura.tipo_documento || 'Factura Emitida'}</span>
                          {factura.cantidad && (
                            <span className="text-xs px-2 py-1 rounded bg-success/20 text-success">
                              {factura.cantidad} docs
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {fecha}
                          {factura.monto_neto && ` | Neto: $${typeof factura.monto_neto === 'number' ? factura.monto_neto.toLocaleString('es-CL') : factura.monto_neto}`}
                        </p>
                        {factura.iva_recuperable && (
                          <p className="text-xs text-muted-foreground mt-1">
                            IVA: ${typeof factura.iva_recuperable === 'number' ? factura.iva_recuperable.toLocaleString('es-CL') : factura.iva_recuperable}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-success">
                          ${monto.toLocaleString("es-CL")}
                        </p>
                      </div>
                    </div>
                  );
                })}
                {/* Boletas Emitidas */}
                {datosSII.boletasEmitidas && datosSII.boletasEmitidas.map((boleta: any, idx: number) => {
                  const parseAmount = (amount: string | number | undefined): number => {
                    if (!amount) return 0;
                    if (typeof amount === 'number') return amount;
                    const cleaned = String(amount).replace(/[.\s]/g, '').replace(',', '.');
                    return parseFloat(cleaned) || 0;
                  };
                  const monto = parseAmount(boleta.total || boleta.Total);
                  const fecha = boleta.Fecha || (boleta.fecha ? new Date(boleta.fecha).toLocaleDateString('es-CL') : 'Sin fecha');
                  const iva = boleta.iva || boleta.iva_recuperable || 0;
                  return (
                    <div key={`boleta_emitida_${idx}`} className="flex items-center justify-between p-3 rounded-lg border bg-muted/50">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Receipt className="h-4 w-4 text-success" />
                          <span className="font-semibold">{boleta.tipo_documento || 'Boleta Emitida'}</span>
                          {boleta.cantidad && (
                            <span className="text-xs px-2 py-1 rounded bg-success/20 text-success">
                              {boleta.cantidad} docs
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {fecha}
                          {boleta.monto_neto && ` | Neto: $${typeof boleta.monto_neto === 'number' ? boleta.monto_neto.toLocaleString('es-CL') : boleta.monto_neto}`}
                        </p>
                        {iva > 0 && (
                          <p className="text-xs text-muted-foreground mt-1">
                            IVA: ${typeof iva === 'number' ? iva.toLocaleString('es-CL') : iva}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-success">
                          ${monto.toLocaleString("es-CL")}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      ) : null}

      {/* Debug info - solo en desarrollo */}
      {process.env.NODE_ENV === 'development' && datosSII && (
        <Card className="bg-muted/50">
          <CardHeader>
            <CardTitle className="text-sm">Debug: Datos del SII cargados</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs space-y-1">
              <p>Facturas Emitidas: {datosSII.facturasEmitidas?.length || 0}</p>
              <p>Facturas Recibidas: {datosSII.facturasRecibidas?.length || 0}</p>
              <p>Boletas Emitidas: {datosSII.boletasEmitidas?.length || 0}</p>
              <p>Boletas Recibidas: {datosSII.boletasRecibidas?.length || 0}</p>
              <p>Total Egresos (incluyendo SII): {egresosFiltrados.length}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Lista de Egresos */}
      <Card>
        <CardHeader>
          <CardTitle>Registro de Egresos</CardTitle>
          <CardDescription>
            Lista de todos tus gastos, impuestos e inversiones {datosSII && (datosSII.facturasRecibidas?.length || datosSII.boletasRecibidas?.length) ? `(incluye ${(datosSII.facturasRecibidas?.length || 0) + (datosSII.boletasRecibidas?.length || 0)} facturas y boletas recibidas del SII)` : ''}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {egresosFiltrados.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No hay egresos registrados. Agrega tu primer egreso para comenzar.
            </div>
          ) : (
            <ScrollArea className="h-[400px]">
              <div className="space-y-2">
                {egresosFiltrados.map((egreso) => (
                  <div
                    key={egreso.id}
                    className="flex items-center justify-between p-3 rounded-lg border bg-muted/50"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        {egreso.id.startsWith('sii_') ? (
                          egreso.categoria.includes('Factura') ? (
                            <FileText className="h-4 w-4 text-warning" />
                          ) : (
                            <Receipt className="h-4 w-4 text-warning" />
                          )
                        ) : (
                          <ArrowDownCircle className="h-4 w-4 text-warning" />
                        )}
                        <span className="font-semibold">{egreso.categoria}</span>
                        {!egreso.id.startsWith('sii_') && (
                          <span className="text-xs px-2 py-1 rounded bg-muted">
                            {egreso.tipo}
                          </span>
                        )}
                        {egreso.id.startsWith('sii_') && (
                          <span className="text-xs px-2 py-1 rounded bg-warning/20 text-warning">
                            SII
                          </span>
                        )}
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
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

