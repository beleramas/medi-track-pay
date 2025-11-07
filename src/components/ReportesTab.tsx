import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  BarChart3,
  TrendingUp,
  Calendar,
  DollarSign,
  Building2,
  FileSpreadsheet,
  Download,
  FileCheck,
  AlertCircle,
  PieChart,
  ArrowUpDown,
  Receipt,
  Calculator,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Reporte {
  id: string;
  titulo: string;
  descripcion: string;
  categoria: string;
  icon: any;
  formato: string[];
  frecuencia: string;
}

const reportes: Reporte[] = [
  // Reportes Contables
  {
    id: "balance-mensual",
    titulo: "Balance Mensual",
    descripcion: "Resumen contable mensual con ingresos, gastos y balance final",
    categoria: "Contables",
    icon: FileText,
    formato: ["PDF", "Excel", "CSV"],
    frecuencia: "Mensual",
  },
  {
    id: "estado-resultados",
    titulo: "Estado de Resultados",
    descripcion: "Estado de resultados completo para período específico",
    categoria: "Contables",
    icon: Calculator,
    formato: ["PDF", "Excel"],
    frecuencia: "Personalizable",
  },
  {
    id: "libro-ingresos",
    titulo: "Libro de Ingresos",
    descripcion: "Registro completo de todos los ingresos por prestaciones realizadas",
    categoria: "Contables",
    icon: Receipt,
    formato: ["PDF", "Excel", "CSV"],
    frecuencia: "Mensual/Anual",
  },
  {
    id: "reporte-fiscal",
    titulo: "Reporte Fiscal SII",
    descripcion: "Informe listo para presentación ante el Servicio de Impuestos Internos",
    categoria: "Contables",
    icon: FileCheck,
    formato: ["PDF", "XML"],
    frecuencia: "Mensual/Anual",
  },
  
  // Reportes Estadísticos
  {
    id: "estadisticas-prestaciones",
    titulo: "Estadísticas de Prestaciones",
    descripcion: "Análisis detallado de procedimientos, frecuencia y rentabilidad",
    categoria: "Estadísticas",
    icon: BarChart3,
    formato: ["PDF", "Excel"],
    frecuencia: "Personalizable",
  },
  {
    id: "rendimiento-clinicas",
    titulo: "Rendimiento por Clínica",
    descripcion: "Comparativa de facturación y rentabilidad por institución",
    categoria: "Estadísticas",
    icon: Building2,
    formato: ["PDF", "Excel"],
    frecuencia: "Mensual/Trimestral",
  },
  {
    id: "tendencias-ingresos",
    titulo: "Tendencias de Ingresos",
    descripcion: "Análisis de tendencias históricas y proyecciones futuras",
    categoria: "Estadísticas",
    icon: TrendingUp,
    formato: ["PDF", "Excel"],
    frecuencia: "Mensual/Anual",
  },
  {
    id: "analisis-procedimientos",
    titulo: "Análisis de Procedimientos",
    descripcion: "Ranking de procedimientos más rentables y frecuentes",
    categoria: "Estadísticas",
    icon: PieChart,
    formato: ["PDF", "Excel"],
    frecuencia: "Trimestral/Anual",
  },
  
  // Reportes de Gestión
  {
    id: "reporte-morosidad",
    titulo: "Reporte de Morosidad",
    descripcion: "Pagos pendientes y vencidos con análisis de días de cobranza",
    categoria: "Gestión",
    icon: AlertCircle,
    formato: ["PDF", "Excel"],
    frecuencia: "Mensual",
  },
  {
    id: "proyeccion-ingresos",
    titulo: "Proyección de Ingresos",
    descripcion: "Estimación de ingresos futuros basada en prestaciones pendientes",
    categoria: "Gestión",
    icon: Calendar,
    formato: ["PDF", "Excel"],
    frecuencia: "Mensual",
  },
  {
    id: "comparativo-periodos",
    titulo: "Comparativo de Períodos",
    descripcion: "Comparación mes a mes o año a año de ingresos y prestaciones",
    categoria: "Gestión",
    icon: ArrowUpDown,
    formato: ["PDF", "Excel"],
    frecuencia: "Personalizable",
  },
  {
    id: "resumen-ejecutivo",
    titulo: "Resumen Ejecutivo",
    descripcion: "Dashboard ejecutivo con métricas clave de tu práctica médica",
    categoria: "Gestión",
    icon: DollarSign,
    formato: ["PDF", "PowerPoint"],
    frecuencia: "Mensual/Trimestral",
  },
];

export const ReportesTab = () => {
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const categorias = ["all", ...Array.from(new Set(reportes.map((r) => r.categoria)))];

  const reportesFiltrados = selectedCategory === "all"
    ? reportes
    : reportes.filter((r) => r.categoria === selectedCategory);

  const handleGenerarReporte = (reporte: Reporte) => {
    toast({
      title: "Generando reporte...",
      description: `El reporte "${reporte.titulo}" se está generando. Esto puede tardar unos momentos.`,
    });
    
    // Simular generación de reporte
    setTimeout(() => {
      toast({
        title: "¡Reporte generado!",
        description: `El reporte "${reporte.titulo}" está listo para descargar.`,
      });
    }, 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Reportes</h2>
        <p className="text-muted-foreground">
          Genera informes profesionales y listos para exportar
        </p>
      </div>

      {/* Filtros por categoría */}
      <div className="flex flex-wrap gap-2">
        {categorias.map((categoria) => (
          <Button
            key={categoria}
            variant={selectedCategory === categoria ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(categoria)}
          >
            {categoria === "all" ? "Todos" : categoria}
          </Button>
        ))}
      </div>

      {/* Grid de reportes */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {reportesFiltrados.map((reporte) => {
          const Icon = reporte.icon;
          return (
            <Card key={reporte.id} className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
              <CardHeader>
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-lg bg-gradient-hero flex items-center justify-center shadow-soft">
                    <Icon className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {reporte.categoria}
                  </Badge>
                </div>
                <CardTitle className="text-lg">{reporte.titulo}</CardTitle>
                <CardDescription className="mt-2 min-h-[60px]">
                  {reporte.descripcion}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Formatos disponibles */}
                <div className="flex flex-wrap gap-2">
                  {reporte.formato.map((fmt) => (
                    <Badge key={fmt} variant="outline" className="text-xs">
                      {fmt}
                    </Badge>
                  ))}
                </div>

                {/* Frecuencia */}
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>{reporte.frecuencia}</span>
                </div>

                {/* Botón de generar */}
                <Button
                  className="w-full"
                  onClick={() => handleGenerarReporte(reporte)}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Generar Reporte
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Información adicional */}
      <Card className="bg-muted/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-primary" />
            Formatos de Exportación
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="font-semibold mb-2">PDF</p>
              <p className="text-muted-foreground">
                Ideal para presentaciones y documentos oficiales
              </p>
            </div>
            <div>
              <p className="font-semibold mb-2">Excel</p>
              <p className="text-muted-foreground">
                Para análisis detallado y manipulación de datos
              </p>
            </div>
            <div>
              <p className="font-semibold mb-2">CSV/XML</p>
              <p className="text-muted-foreground">
                Para importar en sistemas contables y tributarios
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};


