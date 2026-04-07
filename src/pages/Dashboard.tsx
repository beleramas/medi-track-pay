import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { NotificationsBell } from "@/components/NotificationsBell";
import { PrestacionesTab } from "@/components/PrestacionesTab";
import { ClinicasTab } from "@/components/ClinicasTab";
import { PerfilTab } from "@/components/PerfilTab";
import { CalendarioTab } from "@/components/CalendarioTab";
import { PrestacionesStats } from "@/components/PrestacionesStats";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { ConexionesTab } from "@/components/ConexionesTab";
import { BepamedBankTab } from "@/components/BepamedBankTab";
import { ReportesTab } from "@/components/ReportesTab";
import { FinanzasTab } from "@/components/FinanzasTab";
import { AIChat } from "@/components/AIChat";
import { OnboardingWizard } from "@/components/OnboardingWizard";
import { DashboardHome } from "@/components/DashboardHome";
import { BoletasTab } from "@/components/BoletasTab";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Link2, BarChart3, Settings } from "lucide-react";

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

const Dashboard = () => {
  const { user, signOut, loading } = useAuth();
  const navigate = useNavigate();
  const [prestaciones, setPrestaciones] = useState<Prestacion[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [periodoFiltro, setPeriodoFiltro] = useState<string>("all"); // all, month, year
  const [activeSection, setActiveSection] = useState<string>("inicio");
  const [showOnboarding, setShowOnboarding] = useState(false);

  const seedDemoData = useCallback((userId: string) => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();

    const demoData: Prestacion[] = [
      { id: crypto.randomUUID(), fecha: new Date(y, m, 2).toISOString().split("T")[0], institucion: "Clínica Las Condes", tipo_prestacion: "Consulta General", monto: 45000, estado: "pagada", fecha_pago_estimada: null },
      { id: crypto.randomUUID(), fecha: new Date(y, m, 3).toISOString().split("T")[0], institucion: "Clínica Las Condes", tipo_prestacion: "Ecografía", monto: 85000, estado: "pagada", fecha_pago_estimada: null },
      { id: crypto.randomUUID(), fecha: new Date(y, m, 5).toISOString().split("T")[0], institucion: "Hospital Clínico UC", tipo_prestacion: "Cirugía Menor", monto: 350000, estado: "bonificada", fecha_pago_estimada: new Date(y, m, 20).toISOString().split("T")[0] },
      { id: crypto.randomUUID(), fecha: new Date(y, m, 7).toISOString().split("T")[0], institucion: "Clínica Alemana", tipo_prestacion: "Consulta Especialidad", monto: 65000, estado: "pendiente", fecha_pago_estimada: new Date(y, m + 1, 5).toISOString().split("T")[0] },
      { id: crypto.randomUUID(), fecha: new Date(y, m, 8).toISOString().split("T")[0], institucion: "Clínica Alemana", tipo_prestacion: "Consulta Especialidad", monto: 65000, estado: "pendiente", fecha_pago_estimada: new Date(y, m + 1, 5).toISOString().split("T")[0] },
      { id: crypto.randomUUID(), fecha: new Date(y, m, 10).toISOString().split("T")[0], institucion: "Clínica Las Condes", tipo_prestacion: "Consulta General", monto: 45000, estado: "pendiente", fecha_pago_estimada: new Date(y, m + 1, 10).toISOString().split("T")[0] },
      { id: crypto.randomUUID(), fecha: new Date(y, m, 12).toISOString().split("T")[0], institucion: "Hospital Clínico UC", tipo_prestacion: "Procedimiento Ambulatorio", monto: 180000, estado: "pendiente", fecha_pago_estimada: null },
      { id: crypto.randomUUID(), fecha: new Date(y, m, 14).toISOString().split("T")[0], institucion: "Clínica Alemana", tipo_prestacion: "Ecografía", monto: 90000, estado: "pendiente", fecha_pago_estimada: null },
      // Previous month
      { id: crypto.randomUUID(), fecha: new Date(y, m - 1, 5).toISOString().split("T")[0], institucion: "Clínica Las Condes", tipo_prestacion: "Consulta General", monto: 45000, estado: "pagada", fecha_pago_estimada: null },
      { id: crypto.randomUUID(), fecha: new Date(y, m - 1, 10).toISOString().split("T")[0], institucion: "Clínica Alemana", tipo_prestacion: "Consulta Especialidad", monto: 65000, estado: "pagada", fecha_pago_estimada: null },
      { id: crypto.randomUUID(), fecha: new Date(y, m - 1, 15).toISOString().split("T")[0], institucion: "Hospital Clínico UC", tipo_prestacion: "Cirugía Menor", monto: 350000, estado: "pagada", fecha_pago_estimada: null },
      { id: crypto.randomUUID(), fecha: new Date(y, m - 1, 20).toISOString().split("T")[0], institucion: "Clínica Las Condes", tipo_prestacion: "Ecografía", monto: 85000, estado: "pagada", fecha_pago_estimada: null },
      { id: crypto.randomUUID(), fecha: new Date(y, m - 1, 25).toISOString().split("T")[0], institucion: "Clínica Alemana", tipo_prestacion: "Procedimiento Ambulatorio", monto: 180000, estado: "pagada", fecha_pago_estimada: null },
    ];

    localStorage.setItem(`prestaciones_${userId}`, JSON.stringify(demoData));
    setPrestaciones(demoData);
    setLoadingData(false);
  }, []);

  // Check if this is a demo/new session
  useEffect(() => {
    if (user) {
      const isDemo = localStorage.getItem("bepamed_demo_session");
      if (isDemo === "true") {
        // Clear all user-specific localStorage for fresh experience
        const keysToRemove = [
          `onboarding_complete_${user.id}`,
          `clinicas_${user.id}`,
          `boletas_${user.id}`,
          `conexiones_${user.id}`,
          `prestaciones_${user.id}`,
          `sii_sync_data_${user.id}`,
          `calendario_events_${user.id}`,
          `profile_extended_${user.id}`,
          `datos_bancarios_${user.id}`,
        ];
        keysToRemove.forEach((key) => localStorage.removeItem(key));
        localStorage.removeItem("bepamed_demo_session");
        seedDemoData(user.id);
      }

      const onboardingDone = localStorage.getItem(`onboarding_complete_${user.id}`);
      if (!onboardingDone) {
        setShowOnboarding(true);
      }
    }
  }, [user, seedDemoData]);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchPrestaciones();
    }
  }, [user]);

  const fetchPrestaciones = () => {
    if (!user) return;
    try {
      const stored = localStorage.getItem(`prestaciones_${user.id}`);
      const data: Prestacion[] = stored ? JSON.parse(stored) : [];
      data.sort((a, b) => b.fecha.localeCompare(a.fecha));
      setPrestaciones(data);
    } catch (error) {
      console.error("Error fetching prestaciones:", error);
    } finally {
      setLoadingData(false);
    }
  };

  // Mostrar loading mientras se verifica autenticación
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando...</p>
        </div>
      </div>
    );
  }

  // Si no hay usuario, mostrar loading mientras se redirige
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cerrando sesión...</p>
        </div>
      </div>
    );
  }


  return (
    <SidebarProvider>
      <DashboardSidebar activeSection={activeSection} onSectionChange={setActiveSection} />
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3 sm:px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4 hidden sm:block" />
          <div className="flex flex-1 items-center justify-between min-w-0">
            <h1 className="text-sm sm:text-base font-semibold truncate text-muted-foreground">
              {activeSection === "inicio" && "Copiloto"}
              {activeSection === "prestaciones" && "Prestaciones"}
              {activeSection === "boletas" && "Boletas y Facturas"}
              {activeSection === "estadisticas" && "Estadísticas"}
              {activeSection === "reportes" && "Reportes"}
              {activeSection === "conexiones" && "Conexiones"}
              {activeSection === "clinicas" && "Clínicas"}
              {activeSection === "calendario" && "Calendario"}
              {activeSection === "finanzas" && "Finanzas y Contabilidad"}
              {activeSection === "bepamed-bank" && "BEPAMED Bank"}
              {activeSection === "perfil" && "Perfil"}
              {activeSection === "ajustes" && "Ajustes"}
            </h1>
            <div className="flex items-center gap-2 flex-shrink-0">
              <NotificationsBell prestaciones={prestaciones} periodoFiltro={periodoFiltro} />
              <span className="hidden md:inline text-xs text-muted-foreground truncate max-w-[120px]">
                {user.email}
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 sm:h-9 sm:w-auto sm:px-3"
                onClick={async () => {
                  await signOut();
                  navigate("/auth");
                }}
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline ml-2">Salir</span>
              </Button>
            </div>
          </div>
        </header>

        {/* Main layout: content + chat panel */}
        <div className="flex flex-1 overflow-hidden">
          {/* Content area */}
          <main className="flex-1 overflow-y-auto p-3 sm:p-4 md:p-6">
            {activeSection === "inicio" && (
              <DashboardHome
                prestaciones={prestaciones}
                onNavigate={setActiveSection}
                userName={user.user_metadata?.full_name || user.email || ""}
              />
            )}
            {activeSection === "prestaciones" && (
              <PrestacionesTab
                prestaciones={prestaciones}
                onUpdate={fetchPrestaciones}
                periodoFiltro={periodoFiltro}
                onPeriodoChange={setPeriodoFiltro}
                loadingData={loadingData}
              />
            )}
            {activeSection === "estadisticas" && (
              <PrestacionesStats prestaciones={prestaciones} periodoFiltro={periodoFiltro} />
            )}
            {activeSection === "boletas" && (
              <BoletasTab prestaciones={prestaciones} />
            )}
            {activeSection === "reportes" && <ReportesTab />}
            {activeSection === "conexiones" && <ConexionesTab />}
            {activeSection === "clinicas" && (
              <ClinicasTab prestaciones={prestaciones} />
            )}
            {activeSection === "calendario" && <CalendarioTab />}
            {activeSection === "finanzas" && (
              <FinanzasTab prestaciones={prestaciones} />
            )}
            {activeSection === "bepamed-bank" && <BepamedBankTab />}
            {activeSection === "perfil" && <PerfilTab />}
            {activeSection === "ajustes" && (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Settings className="h-16 w-16 text-muted-foreground mb-4" />
                <h2 className="text-2xl font-bold mb-2">Ajustes</h2>
                <p className="text-muted-foreground max-w-md">
                  Próximamente: Configura tus preferencias y ajustes de la aplicación.
                </p>
              </div>
            )}
          </main>

          {/* Chat panel - always visible on desktop */}
          <aside className="hidden lg:flex w-[380px] border-l bg-muted/30 flex-col">
            <AIChat prestaciones={prestaciones} activeSection={activeSection} />
          </aside>
        </div>
      </SidebarInset>
      {showOnboarding && (
        <OnboardingWizard
          onComplete={() => setShowOnboarding(false)}
          userName={user.user_metadata?.full_name || user.email?.split("@")[0] || ""}
          userId={user.id}
        />
      )}
    </SidebarProvider>
  );
};

export default Dashboard;
