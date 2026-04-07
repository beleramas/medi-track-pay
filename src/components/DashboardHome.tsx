import { useMemo } from "react";
import {
  startOfMonth,
  endOfMonth,
  subMonths,
  parseISO,
  isWithinInterval,
  format,
  isBefore,
  addDays,
} from "date-fns";
import { es } from "date-fns/locale/es";
import {
  Receipt,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Plus,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// ─── types ────────────────────────────────────────────────────────────────────

interface DashboardHomeProps {
  prestaciones: Array<{
    id: string;
    fecha: string;
    institucion: string;
    tipo_prestacion: string;
    monto: number;
    estado: string;
    fecha_pago_estimada: string | null;
    notas?: string | null;
  }>;
  onNavigate: (section: string) => void;
  userName: string;
}

// ─── helpers ──────────────────────────────────────────────────────────────────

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

function safeParseISO(dateStr: string): Date | null {
  try {
    return parseISO(dateStr);
  } catch {
    return null;
  }
}

function isInInterval(dateStr: string, start: Date, end: Date): boolean {
  const d = safeParseISO(dateStr);
  if (!d) return false;
  try {
    return isWithinInterval(d, { start, end });
  } catch {
    return false;
  }
}

// ─── copilot tips pool ────────────────────────────────────────────────────────

const TIPS: Array<{
  title: string;
  subtitle: string;
  section: string;
  actionLabel: string;
}> = [
  {
    title: "¿Sabías que puedes importar prestaciones desde CSV?",
    subtitle:
      "Sube un archivo con tus prestaciones y el sistema las registra automáticamente en segundos.",
    section: "prestaciones",
    actionLabel: "Importar ahora →",
  },
  {
    title: "Conecta tu SII para sincronizar automáticamente",
    subtitle:
      "Vincula tu cuenta SII y tus boletas se enviarán sin que tengas que hacer nada.",
    section: "configuracion",
    actionLabel: "Configurar →",
  },
  {
    title: "Genera reportes mensuales con un clic",
    subtitle:
      "Exporta un resumen de tus prestaciones e ingresos en PDF o Excel para llevar a tu contador.",
    section: "estadisticas",
    actionLabel: "Ver estadísticas →",
  },
  {
    title: "Filtra por clínica para ver tu rendimiento por institución",
    subtitle:
      "Compara cuánto facturas en cada institución y detecta dónde conviene enfocar tu tiempo.",
    section: "estadisticas",
    actionLabel: "Ver estadísticas →",
  },
];

// ─── action card component ────────────────────────────────────────────────────

interface ActionCardProps {
  borderColor: string;
  icon: React.ReactNode;
  iconColor: string;
  title: string;
  subtitle: string;
  actionLabel: string;
  onAction: () => void;
}

function ActionCard({
  borderColor,
  icon,
  iconColor,
  title,
  subtitle,
  actionLabel,
  onAction,
}: ActionCardProps) {
  return (
    <Card
      className={`bg-white rounded-xl shadow-sm border-l-4 ${borderColor} hover:shadow-md hover:-translate-y-0.5 transition-all duration-200`}
    >
      <CardContent className="py-4 px-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <span className={`mt-0.5 shrink-0 ${iconColor}`}>{icon}</span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground leading-snug">
                {title}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                {subtitle}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="shrink-0 text-xs font-medium whitespace-nowrap"
            onClick={onAction}
          >
            {actionLabel}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── main component ───────────────────────────────────────────────────────────

export function DashboardHome({
  prestaciones,
  onNavigate,
  userName,
}: DashboardHomeProps) {
  const now = new Date();

  // ── date intervals ──────────────────────────────────────────────────────────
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

  // ── derived data ─────────────────────────────────────────────────────────────
  const currentMonthItems = useMemo(
    () =>
      prestaciones.filter((p) =>
        isInInterval(p.fecha, currentMonthStart, currentMonthEnd)
      ),
    [prestaciones, currentMonthStart, currentMonthEnd]
  );

  const prevMonthItems = useMemo(
    () =>
      prestaciones.filter((p) =>
        isInInterval(p.fecha, prevMonthStart, prevMonthEnd)
      ),
    [prestaciones, prevMonthStart, prevMonthEnd]
  );

  // Prestaciones pendientes (sin boleta = estado "pendiente")
  const pendientes = useMemo(
    () => prestaciones.filter((p) => p.estado === "pendiente"),
    [prestaciones]
  );

  // Next upcoming estimated payment among pending items (within next 30 days)
  const nextPago = useMemo(() => {
    const upcoming = pendientes
      .filter((p) => {
        if (!p.fecha_pago_estimada) return false;
        const d = safeParseISO(p.fecha_pago_estimada);
        if (!d) return false;
        return !isBefore(d, now) && isBefore(d, addDays(now, 31));
      })
      .sort((a, b) => {
        const da = safeParseISO(a.fecha_pago_estimada!)!;
        const db = safeParseISO(b.fecha_pago_estimada!)!;
        return da.getTime() - db.getTime();
      });
    return upcoming[0] ?? null;
  }, [pendientes, now]);

  // Month totals
  const currentMonthTotal = useMemo(
    () => currentMonthItems.reduce((s, p) => s + p.monto, 0),
    [currentMonthItems]
  );

  const prevMonthTotal = useMemo(
    () => prevMonthItems.reduce((s, p) => s + p.monto, 0),
    [prevMonthItems]
  );

  // Month-over-month pct
  const momPct = useMemo(() => {
    if (prevMonthTotal === 0) return null;
    return Math.round(((currentMonthTotal - prevMonthTotal) / prevMonthTotal) * 100);
  }, [currentMonthTotal, prevMonthTotal]);

  // Bottom mini-stats
  const totalPendienteCount = pendientes.length;

  // Deterministic tip (based on day of month so it's stable per session)
  const tip = TIPS[now.getDate() % TIPS.length];

  // ── greeting helpers ─────────────────────────────────────────────────────────
  const dateLabel = format(now, "EEEE d 'de' MMMM 'de' yyyy", { locale: es });
  const capitalizedDate = dateLabel.charAt(0).toUpperCase() + dateLabel.slice(1);

  // ── boleta breakdown by clinic ───────────────────────────────────────────────
  const pendientesByClinica = useMemo(() => {
    const map: Record<string, number> = {};
    pendientes.forEach((p) => {
      map[p.institucion] = (map[p.institucion] ?? 0) + p.monto;
    });
    return map;
  }, [pendientes]);

  const boletaDesglose = Object.entries(pendientesByClinica)
    .map(([name, total]) => `${name}: ${formatCLP(total)}`)
    .join(" · ");

  // ── total pendiente ───────────────────────────────────────────────────────────
  const totalPendienteMonto = pendientes.reduce((s, p) => s + p.monto, 0);

  // ─────────────────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6 p-6 max-w-2xl mx-auto">
      {/* ── Greeting ── */}
      <div>
        <p className="text-base font-semibold text-foreground">
          {getGreeting()}, {getFirstName(userName)}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">{capitalizedDate}</p>
        <p className="text-xs text-muted-foreground mt-0.5">
          Aquí tienes lo importante de hoy
        </p>
      </div>

      {/* ── Copilot Feed ── */}
      <div className="space-y-4">
        {/* Card 1 — Boletas pendientes */}
        {pendientes.length > 0 && (
          <ActionCard
            borderColor="border-l-orange-400"
            icon={<Receipt className="h-4 w-4" />}
            iconColor="text-orange-500"
            title={`Tienes ${pendientes.length} prestacion${pendientes.length > 1 ? "es" : ""} sin boleta por ${formatCLP(totalPendienteMonto)}`}
            subtitle={boletaDesglose || "Sin desglose disponible"}
            actionLabel="Generar boletas →"
            onAction={() => onNavigate("boletas")}
          />
        )}

        {/* Card 2 — Próximo pago estimado */}
        {nextPago && (
          <ActionCard
            borderColor="border-l-green-500"
            icon={<DollarSign className="h-4 w-4" />}
            iconColor="text-green-600"
            title={`Próximo pago estimado: ${formatCLP(nextPago.monto)} de ${nextPago.institucion}`}
            subtitle={
              nextPago.fecha_pago_estimada
                ? `Fecha estimada: ${format(
                    parseISO(nextPago.fecha_pago_estimada),
                    "d 'de' MMMM 'de' yyyy",
                    { locale: es }
                  )}`
                : "Fecha estimada no disponible"
            }
            actionLabel="Ver prestaciones →"
            onAction={() => onNavigate("prestaciones")}
          />
        )}

        {/* Card 3 — Resumen del mes OR sin actividad */}
        {currentMonthItems.length > 0 ? (
          <ActionCard
            borderColor="border-l-blue-500"
            icon={
              momPct !== null && momPct < 0 ? (
                <TrendingDown className="h-4 w-4" />
              ) : (
                <TrendingUp className="h-4 w-4" />
              )
            }
            iconColor="text-blue-600"
            title={`Este mes: ${formatCLP(currentMonthTotal)} facturado en ${currentMonthItems.length} prestacion${currentMonthItems.length > 1 ? "es" : ""}`}
            subtitle={
              momPct !== null
                ? `${momPct >= 0 ? "+" : ""}${momPct}% vs mes anterior`
                : "Sin datos del mes anterior para comparar"
            }
            actionLabel="Ver estadísticas →"
            onAction={() => onNavigate("estadisticas")}
          />
        ) : (
          <ActionCard
            borderColor="border-l-blue-500"
            icon={<Plus className="h-4 w-4" />}
            iconColor="text-blue-600"
            title="No has registrado prestaciones este mes"
            subtitle="Registra tus consultas y procedimientos para llevar el control"
            actionLabel="Agregar prestación →"
            onAction={() => onNavigate("prestaciones")}
          />
        )}

        {/* Card 4 — Tip del copiloto */}
        <ActionCard
          borderColor="border-l-purple-500"
          icon={<Sparkles className="h-4 w-4" />}
          iconColor="text-purple-600"
          title={tip.title}
          subtitle={tip.subtitle}
          actionLabel={tip.actionLabel}
          onAction={() => onNavigate(tip.section)}
        />
      </div>

      {/* ── Bottom mini stats ── */}
      <div className="flex flex-wrap gap-2 pt-2">
        <Badge variant="secondary" className="text-xs font-normal">
          {currentMonthItems.length} prestacion{currentMonthItems.length !== 1 ? "es" : ""} este mes
        </Badge>
        <Badge variant="secondary" className="text-xs font-normal">
          {formatCLP(currentMonthTotal)} facturado
        </Badge>
        <Badge variant="secondary" className="text-xs font-normal">
          {totalPendienteCount} pendiente{totalPendienteCount !== 1 ? "s" : ""}
        </Badge>
      </div>
    </div>
  );
}
