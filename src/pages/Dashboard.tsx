import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Activity, LogOut, DollarSign, Clock, CheckCircle, Plus } from "lucide-react";
import { Link } from "react-router-dom";

interface Prestacion {
  id: string;
  fecha: string;
  institucion: string;
  tipo_prestacion: string;
  monto: number;
  estado: string;
  fecha_pago_estimada: string | null;
}

const Dashboard = () => {
  const { user, signOut, loading } = useAuth();
  const navigate = useNavigate();
  const [prestaciones, setPrestaciones] = useState<Prestacion[]>([]);
  const [loadingData, setLoadingData] = useState(true);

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

  const fetchPrestaciones = async () => {
    try {
      const { data, error } = await supabase
        .from("prestaciones")
        .select("*")
        .order("fecha", { ascending: false });

      if (error) throw error;
      setPrestaciones(data || []);
    } catch (error) {
      console.error("Error fetching prestaciones:", error);
    } finally {
      setLoadingData(false);
    }
  };

  if (loading || !user) {
    return null;
  }

  const totalFacturado = prestaciones.reduce((sum, p) => sum + Number(p.monto), 0);
  const totalPendiente = prestaciones
    .filter((p) => p.estado !== "pagada")
    .reduce((sum, p) => sum + Number(p.monto), 0);
  const totalPagado = prestaciones
    .filter((p) => p.estado === "pagada")
    .reduce((sum, p) => sum + Number(p.monto), 0);

  const getEstadoBadge = (estado: string) => {
    const variants = {
      pendiente: "warning",
      bonificada: "secondary",
      pagada: "success",
    };
    return (
      <Badge variant={variants[estado as keyof typeof variants] as any}>
        {estado.charAt(0).toUpperCase() + estado.slice(1)}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <nav className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2">
              <div className="bg-gradient-hero p-2 rounded-lg shadow-soft">
                <Activity className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold bg-gradient-hero bg-clip-text text-transparent">
                BEPAMED
              </span>
            </Link>

            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground hidden sm:block">
                {user.email}
              </span>
              <Button variant="ghost" size="sm" onClick={signOut}>
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Cerrar Sesión</span>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        <div className="space-y-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
            <p className="text-muted-foreground">
              Gestiona tus prestaciones y honorarios médicos
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Facturado</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${totalFacturado.toLocaleString("es-CL")}
                </div>
                <p className="text-xs text-muted-foreground">Este mes</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pendiente de Pago</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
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

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Prestaciones Recientes</CardTitle>
                  <CardDescription>
                    Listado de tus servicios médicos
                  </CardDescription>
                </div>
                <Button>
                  <Plus className="h-4 w-4" />
                  Nueva Prestación
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {loadingData ? (
                <div className="text-center py-8 text-muted-foreground">
                  Cargando prestaciones...
                </div>
              ) : prestaciones.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No hay prestaciones registradas. Agrega tu primera prestación para comenzar.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Fecha</TableHead>
                        <TableHead>Institución</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead className="text-right">Monto</TableHead>
                        <TableHead>Estado</TableHead>
                        <TableHead>Pago Estimado</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {prestaciones.map((prestacion) => (
                        <TableRow key={prestacion.id}>
                          <TableCell>
                            {new Date(prestacion.fecha).toLocaleDateString("es-CL")}
                          </TableCell>
                          <TableCell className="font-medium">
                            {prestacion.institucion}
                          </TableCell>
                          <TableCell>{prestacion.tipo_prestacion}</TableCell>
                          <TableCell className="text-right font-semibold">
                            ${Number(prestacion.monto).toLocaleString("es-CL")}
                          </TableCell>
                          <TableCell>{getEstadoBadge(prestacion.estado)}</TableCell>
                          <TableCell>
                            {prestacion.fecha_pago_estimada
                              ? new Date(prestacion.fecha_pago_estimada).toLocaleDateString("es-CL")
                              : "-"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
