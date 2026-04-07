import { useMemo } from "react";
import {
  startOfMonth,
  endOfMonth,
  subMonths,
  parseISO,
  isWithinInterval,
  format,
  differenceInDays,
} from "date-fns";
import { es } from "date-fns/locale/es";
import {
  Activity,
  DollarSign,
  Clock,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Info,
  Plus,
  BarChart3,
  FileText,
  Calendar,
  ArrowRight,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";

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

interface DashboardHomeProps {
  prestaciones: Prestacion[];
  onNavigate: (section: string) => void;
  userName: string;
}

// ─── helpers ────────────────────────────────────────────────────────────────

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Buenos días";
  if (hour < 20) return "Buenas tardes";
  return "Buenas noches";
}

function getFirstName(fullName: string): string {
  return fullName.trim().split(" ")[0] ?? fullName;
}

function formatCLP(amount: number): string {
  return `$${amount.toLocaleString("es-CL")}`;
}

function isInInterval(dateStr: string, start: Date, end: Date): boolean {
  try {
    return isWithinInterval(parseISO(dateStr), { start, end });
  } catch {
    return false;
  }
}

// ─── sub-components ──────────────────────────────────────────────────────────

interface KpiCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  iconBg: string;
  iconColor: string;
}

function KpiCard({ icon, label, value, iconBg, iconColor }: KpiCardProps) {
  return (
    <Card className="shadow-sm hover:shadow-md transition-shadow duration-200">
      <CardContent className="pt-5 pb-5">
        <div className="flex items-center gap-4">
          <div className={`p-2.5 rounded-lg ${iconBg} shrink-0`}>
            <div className={iconColor}>{icon}</div>
          </div>
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground leading-tight truncate">
              {label}
            </p>
            <p className="text-2xl font-bold tracking-tight mt-0.5">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

type AlertVariant = "warning" | "positive" | "negative" | "info";

interface AlertItem {
  id: string;
  variant: AlertVariant;
  icon: React.ReactNode;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

const alertBorderColors: Record<AlertVariant, string> = {
  warning: "border-l-yellow-400",
  positive: "border-l-green-500",
  negative: "border-l-red-500",
  info: "border-l-blue-500",
};

const alertIconColors: Record<AlertVariant, string> = {
  warning: "text-yellow-500",
  positive: "text-green-600",
  negative: "text-red-500",
  info: "text-blue-500",
};

function AlertCard({ alert }: { alert: AlertItem }) {
  return (
    <Card
      className={`shadow-sm border-l-4 ${alertBorderColors[alert.variant]}`}
    >
      <CardContent className="py-4 px-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span
              className={`mt-0.5 shrink-0 ${alertIconColors[alert.variant]}`}
            >
              {alert.icon}
            </span>
            <p className="text-sm leading-relaxed text-foreground">
              {alert.message}
            </p>
          </div>
          {alert.actionLabel && alert.onAction && (
            <Button
              variant="ghost"
              size="sm"
              className="shrink-0 gap-1 text-xs"
              onClick={alert.onAction}
            >
              {alert.actionLabel}
              <ArrowRight className="h-3 w-3" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

interface QuickActionCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
  iconBg: string;
  iconColor: string;
}

function QuickActionCard({
  icon,
  title,
  description,
  onClick,
  iconBg,
  iconColor,
}: QuickActionCardProps) {
  return (
    <Card
      className="shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group"
      onClick={onClick}
    >
      <CardContent className="pt-5 pb-5">
        <div className={`inline-flex p-2.5 rounded-lg ${iconBg} mb-3`}>
          <span className={iconColor}>{icon}</span>
        </div>
        <p className="font-semibold text-sm leading-tight group-hover:text-primary transition-colors">
          {title}
        </p>
        <p className="text-xs text-muted-foreground mt-1 leading-snug">
          {description}
        </p>
        <div className="mt-3 flex items-center gap-1 text-xs text-muted-foreground group-hover:text-primary transition-colors">
          <span>Ir</span>
          <ChevronRight className="h-3 w-3" />
        </div>
      </CardContent>
    </Card>
  );
}

// ─── main component ──────────────────────────────────────────────────────────

export function DashboardHome({
  prestaciones,
  onNavigate,
  userName,
}: DashboardHomeProps) {
  const now = new Date();

  const { currentMonthStart, currentMonthEnd, prevMonthStart, prevMonthEnd } =
    useMemo(() => {
      const currentMonthStart = startOfMonth(now);
      const currentMonthEnd = endOfMonth(now);
      const prevMonth = subMonths(now, 1);
      return {
        currentMonthStart,
        currentMonthEnd,
        prevMonthStart: startOfMonth(prevMonth),
        prevMonthEnd: endOfMonth(prevMonth),
      };
    }, []);

  const currentMonthPrestaciones = useMemo(
    () =>
      prestaciones.filter((p) =>
        isInInterval(p.fecha, currentMonthStart, currentMonthEnd)
      ),
    [prestaciones, currentMonthStart, currentMonthEnd]
  );

  const prevMonthPrestaciones = useMemo(
    () =>
      prestaciones.filter((p) =>
        isInInterval(p.fecha, prevMonthStart, prevMonthEnd)
      ),
    [prestaciones, prevMonthStart, prevMonthEnd]
  );

  const kpiData = useMemo(() => {
    const count = currentMonthPrestaciones.length;
    const facturado = currentMonthPrestaciones.reduce(
      (sum, p) => sum + p.monto,
      0
    );
    const pendiente = currentMonthPrestaciones
      .filter((p) => p.estado === "pendiente")
      .reduce((sum, p) => sum + p.monto, 0);
    const pagado = currentMonthPrestaciones
      .filter((p) => p.estado === "pagado")
      .reduce((sum, p) => sum + p.monto, 0);
    return { count, facturado, pendiente, pagado };
  }, [currentMonthPrestaciones]);

  const alerts = useMemo<AlertItem[]>(() => {
    const items: AlertItem[] = [];

    // Overdue pending prestaciones (> 30 days old)
    const overduePending = prestaciones.filter(
      (p) =>
        p.estado === "pendiente" &&
        differenceInDays(now, parseISO(p.fecha)) > 30
    );
    if (overduePending.length > 0) {
      const total = overduePending.reduce((sum, p) => sum + p.monto, 0);
      items.push({
        id: "overdue",
        variant: "warning",
        icon: <AlertTriangle className="h-4 w-4" />,
        message: `Tienes ${overduePending.length} prestación${overduePending.length > 1 ? "es" : ""} pendiente${overduePending.length > 1 ? "s" : ""} hace más de 30 días por ${formatCLP(total)}.`,
        actionLabel: "Ver",
        onAction: () => onNavigate("prestaciones"),
      });
    }

    // Current month summary
    if (currentMonthPrestaciones.length > 0) {
      const total = currentMonthPrestaciones.reduce(
        (sum, p) => sum + p.monto,
        0
      );
      items.push({
        id: "current-month",
        variant: "info",
        icon: <Info className="h-4 w-4" />,
        message: `Este mes llevas ${currentMonthPrestaciones.length} prestación${currentMonthPrestaciones.length > 1 ? "es" : ""} por ${formatCLP(total)}.`,
        actionLabel: "Ver finanzas",
        onAction: () => onNavigate("finanzas"),
      });
    } else {
      items.push({
        id: "no-current-month",
        variant: "info",
        icon: <Info className="h-4 w-4" />,
        message: "No has registrado prestaciones este mes. ¡Empieza ahora!",
        actionLabel: "Registrar",
        onAction: () => onNavigate("prestaciones"),
      });
    }

    // Month-over-month comparison
    const prevTotal = prevMonthPrestaciones.reduce(
      (sum, p) => sum + p.monto,
      0
    );
    const currentTotal = currentMonthPrestaciones.reduce(
      (sum, p) => sum + p.monto,
      0
    );
    if (prevTotal > 0) {
      const diff = currentTotal - prevTotal;
      const pct = Math.round(Math.abs((diff / prevTotal) * 100));
      const isMore = diff >= 0;
      items.push({
        id: "mom-comparison",
        variant: isMore ? "positive" : "negative",
        icon: isMore ? (
          <TrendingUp className="h-4 w-4" />
        ) : (
          <TrendingDown className="h-4 w-4" />
        ),
        message: `Facturaste ${pct}% ${isMore ? "más" : "menos"} que el mes anterior.`,
        actionLabel: "Ver reportes",
        onAction: () => onNavigate("reportes"),
      });
    }

    return items;
  }, [prestaciones, currentMonthPrestaciones, prevMonthPrestaciones, now, onNavigate]);

  const monthLabel = format(now, "MMMM yyyy", { locale: es });
  const capitalizedMonth =
    monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1);

  // Paid progress out of total billed this month
  const paidProgressPct =
    kpiData.facturado > 0
      ? Math.round((kpiData.pagado / kpiData.facturado) * 100)
      : 0;

  return (
    <div className="space-y-8 p-6 max-w-5xl mx-auto">
      {/* ── Greeting + KPIs ── */}
      <section>
        <div className="mb-5">
          <h1 className="text-2xl font-bold tracking-tight">
            {getGreeting()}, {getFirstName(userName)}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">{capitalizedMonth}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            icon={<Activity className="h-5 w-5" />}
            label="Prestaciones del mes"
            value={String(kpiData.count)}
            iconBg="bg-violet-100"
            iconColor="text-violet-600"
          />
          <KpiCard
            icon={<DollarSign className="h-5 w-5" />}
            label="Facturado del mes"
            value={formatCLP(kpiData.facturado)}
            iconBg="bg-blue-100"
            iconColor="text-blue-600"
          />
          <KpiCard
            icon={<Clock className="h-5 w-5" />}
            label="Pendiente de cobro"
            value={formatCLP(kpiData.pendiente)}
            iconBg="bg-yellow-100"
            iconColor="text-yellow-600"
          />
          <KpiCard
            icon={<CheckCircle2 className="h-5 w-5" />}
            label="Pagado del mes"
            value={formatCLP(kpiData.pagado)}
            iconBg="bg-green-100"
            iconColor="text-green-600"
          />
        </div>

        {/* Paid progress bar */}
        {kpiData.facturado > 0 && (
          <div className="mt-4 flex items-center gap-3">
            <Progress value={paidProgressPct} className="flex-1 h-2" />
            <div className="flex items-center gap-1.5 shrink-0">
              <Badge variant="outline" className="text-xs font-medium">
                {paidProgressPct}% cobrado
              </Badge>
            </div>
          </div>
        )}
      </section>

      <Separator />

      {/* ── Smart Alerts ── */}
      <section>
        <CardHeader className="px-0 pt-0 pb-4">
          <CardTitle className="text-lg">Acciones pendientes</CardTitle>
          <CardDescription>
            Resumen inteligente basado en tus prestaciones
          </CardDescription>
        </CardHeader>

        <div className="space-y-3">
          {alerts.length === 0 ? (
            <Card className="shadow-sm border-l-4 border-l-green-500">
              <CardContent className="py-4 px-5">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
                  <p className="text-sm text-foreground">
                    Todo en orden. No hay acciones pendientes.
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            alerts.map((alert) => <AlertCard key={alert.id} alert={alert} />)
          )}
        </div>
      </section>

      <Separator />

      {/* ── Quick Actions ── */}
      <section>
        <CardHeader className="px-0 pt-0 pb-4">
          <CardTitle className="text-lg">Acciones rápidas</CardTitle>
          <CardDescription>
            Accede rápidamente a las secciones principales
          </CardDescription>
        </CardHeader>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <QuickActionCard
            icon={<Plus className="h-5 w-5" />}
            title="+ Nueva Prestación"
            description="Registra una nueva prestación médica"
            onClick={() => onNavigate("prestaciones")}
            iconBg="bg-violet-100"
            iconColor="text-violet-600"
          />
          <QuickActionCard
            icon={<BarChart3 className="h-5 w-5" />}
            title="Ver Finanzas"
            description="Revisa tus ingresos y cobros"
            onClick={() => onNavigate("finanzas")}
            iconBg="bg-blue-100"
            iconColor="text-blue-600"
          />
          <QuickActionCard
            icon={<FileText className="h-5 w-5" />}
            title="Reportes"
            description="Genera reportes y exporta datos"
            onClick={() => onNavigate("reportes")}
            iconBg="bg-orange-100"
            iconColor="text-orange-600"
          />
          <QuickActionCard
            icon={<Calendar className="h-5 w-5" />}
            title="Mi Calendario"
            description="Consulta tu agenda y citas"
            onClick={() => onNavigate("calendario")}
            iconBg="bg-teal-100"
            iconColor="text-teal-600"
          />
        </div>
      </section>
    </div>
  );
}

export default DashboardHome;
