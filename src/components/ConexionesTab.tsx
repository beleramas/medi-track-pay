import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Link2, CheckCircle2, XCircle, Building2, CreditCard, Activity } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

interface Conexion {
  id: string;
  nombre: string;
  logo: string;
  descripcion: string;
  conectado: boolean;
  icon: any;
  sessionId?: string;
  userInfo?: {
    nombre?: string;
    rut?: string;
    rutCompleto?: string;
    domicilio?: string;
    correo?: string;
  };
}

const proveedores: Conexion[] = [
  {
    id: "sii",
    nombre: "Servicio de Impuestos Internos (SII)",
    logo: "https://www.sii.cl/favicon.ico",
    descripcion: "Conecta con el SII para sincronizar tus declaraciones y facturas electrónicas",
    conectado: false,
    icon: Building2,
  },
  {
    id: "banco",
    nombre: "Banco",
    descripcion: "Conecta con tu banco para sincronizar movimientos y pagos recibidos automáticamente",
    conectado: false,
    icon: CreditCard,
  },
  {
    id: "isapres",
    nombre: "Isapres",
    descripcion: "Conecta con las isapres para obtener información de pagos y prestaciones",
    conectado: false,
    icon: Activity,
  },
];

export const ConexionesTab = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [conexiones, setConexiones] = useState<Conexion[]>(proveedores);
  const [dialogOpen, setDialogOpen] = useState<string | null>(null);
  const [credentials, setCredentials] = useState<Record<string, { usuario: string; password: string }>>({});
  const [connecting, setConnecting] = useState<string | null>(null);
  const [syncing, setSyncing] = useState<string | null>(null);

  const getProveedor = (id: string) => conexiones.find((p) => p.id === id);

  const handleOpenDialog = (id: string) => {
    setDialogOpen(id);
    if (!credentials[id]) {
      setCredentials((prev) => ({
        ...prev,
        [id]: { usuario: "", password: "" },
      }));
    }
  };

  const handleCloseDialog = () => {
    setDialogOpen(null);
  };

  const handleConnect = async (id: string) => {
    const creds = credentials[id];
    if (!creds || !creds.usuario || !creds.password) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Por favor completa todos los campos",
      });
      return;
    }

    // Si es SII, usar conexión real
    if (id === "sii") {
      setConnecting(id);
      try {
        const { connectToSII } = await import("@/lib/sii-api");
        const response = await connectToSII({
          rut: creds.usuario,
          claveTributaria: creds.password,
        });

        if (response.success && response.data?.authenticated) {
          setConexiones((prev) =>
            prev.map((conn) => 
              conn.id === id 
                ? { 
                    ...conn, 
                    conectado: true,
                    sessionId: response.data?.sessionId,
                    userInfo: response.data?.userInfo,
                  } 
                : conn
            )
          );

          // Guardar en Supabase (TODO: implementar)
          // Por ahora guardamos en localStorage
          if (user) {
            const stored = localStorage.getItem(`conexiones_${user.id}`) || "{}";
            const conexionesGuardadas = JSON.parse(stored);
            conexionesGuardadas[id] = {
              conectado: true,
              fecha_conexion: new Date().toISOString(),
              sessionId: response.data?.sessionId,
              userInfo: response.data?.userInfo,
              credenciales: {
                usuario: creds.usuario,
                password: creds.password,
              },
            };
            localStorage.setItem(`conexiones_${user.id}`, JSON.stringify(conexionesGuardadas));
          }

          toast({
            title: "¡Conexión exitosa!",
            description: `Te has conectado exitosamente al SII${response.data?.userInfo?.nombre ? ` - ${response.data.userInfo.nombre}` : ''}`,
          });

          handleCloseDialog();
        } else {
          throw new Error(response.error || response.message || "Error al conectar");
        }
      } catch (error: any) {
        console.error("Error al conectar con SII:", error);
        toast({
          variant: "destructive",
          title: "Error de conexión",
          description: error.message || "No se pudo conectar con el SII. Verifica tus credenciales.",
        });
      } finally {
        setConnecting(null);
      }
      return;
    }

    // Para otros proveedores, mantener comportamiento simulado por ahora
    setConexiones((prev) =>
      prev.map((conn) => (conn.id === id ? { ...conn, conectado: true } : conn))
    );

    if (user) {
      const stored = localStorage.getItem(`conexiones_${user.id}`) || "{}";
      const conexionesGuardadas = JSON.parse(stored);
      conexionesGuardadas[id] = {
        conectado: true,
        fecha_conexion: new Date().toISOString(),
      };
      localStorage.setItem(`conexiones_${user.id}`, JSON.stringify(conexionesGuardadas));
    }

    toast({
      title: "¡Conexión exitosa!",
      description: `Te has conectado exitosamente a ${getProveedor(id)?.nombre}`,
    });

    handleCloseDialog();
  };

  const handleSync = async (id: string) => {
    if (id !== "sii") return;

    let creds = credentials[id] || { usuario: "", password: "" };
    const conexion = getProveedor(id);
    
    if (!creds.usuario || !creds.password) {
      // Intentar obtener credenciales guardadas
      if (user) {
        const stored = localStorage.getItem(`conexiones_${user.id}`);
        if (stored) {
          const conexionesGuardadas = JSON.parse(stored);
          if (conexionesGuardadas[id]?.credenciales) {
            creds = {
              usuario: conexionesGuardadas[id].credenciales.usuario,
              password: conexionesGuardadas[id].credenciales.password,
            };
          }
        }
      }
      
      if (!creds.usuario || !creds.password) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "No se encontraron credenciales. Por favor reconecta al SII.",
        });
        return;
      }
    }

    setSyncing(id);
    console.log("🔄 Iniciando sincronización con SII...");
    console.log("📝 RUT:", creds.usuario);
    try {
      const { syncSIIData } = await import("@/lib/sii-api");
      console.log("📡 Llamando a syncSIIData...");
      const response = await syncSIIData({
        rut: creds.usuario,
        claveTributaria: creds.password,
      }, conexion?.sessionId);
      console.log("📥 Respuesta recibida del servidor");

      if (response.success) {
        console.log("📊 Respuesta completa del servidor:", response);
        console.log("📋 Datos extraídos:", {
          actividadesEconomicas: response.data?.actividadesEconomicas?.length || 0,
          bienesRaices: response.data?.bienesRaices?.length || 0,
          facturasEmitidas: response.data?.facturasEmitidas?.length || 0,
          facturasRecibidas: response.data?.facturasRecibidas?.length || 0,
          boletasEmitidas: response.data?.boletasEmitidas?.length || 0,
          boletasRecibidas: response.data?.boletasRecibidas?.length || 0,
        });
        
        const secciones = [];
        if (response.data?.actividadesEconomicas && response.data.actividadesEconomicas.length > 0) {
          secciones.push(`${response.data.actividadesEconomicas.length} Actividades Económicas`);
        }
        if (response.data?.bienesRaices && response.data.bienesRaices.length > 0) {
          secciones.push(`${response.data.bienesRaices.length} Bienes Raíces`);
        }
        const totalDocumentos = 
          (response.data?.facturasEmitidas?.length || 0) +
          (response.data?.facturasRecibidas?.length || 0) +
          (response.data?.boletasEmitidas?.length || 0) +
          (response.data?.boletasRecibidas?.length || 0);
        if (totalDocumentos > 0) {
          secciones.push(`${totalDocumentos} documentos RCV`);
        }
        
        // Guardar datos sincronizados en localStorage para que PerfilTab pueda accederlos
        if (user) {
          const datosParaGuardar = {
            actividadesEconomicas: response.data?.actividadesEconomicas || [],
            bienesRaices: response.data?.bienesRaices || [],
            facturasEmitidas: response.data?.facturasEmitidas || [],
            facturasRecibidas: response.data?.facturasRecibidas || [],
            boletasEmitidas: response.data?.boletasEmitidas || [],
            boletasRecibidas: response.data?.boletasRecibidas || [],
            fecha_sincronizacion: new Date().toISOString(),
          };
          
          console.log("💾 Guardando datos en localStorage:", {
            actividadesEconomicas: datosParaGuardar.actividadesEconomicas.length,
            bienesRaices: datosParaGuardar.bienesRaices.length,
            facturasEmitidas: datosParaGuardar.facturasEmitidas.length,
            facturasRecibidas: datosParaGuardar.facturasRecibidas.length,
            boletasEmitidas: datosParaGuardar.boletasEmitidas.length,
            boletasRecibidas: datosParaGuardar.boletasRecibidas.length,
          });
          
          localStorage.setItem(
            `sii_sync_data_${user.id}`,
            JSON.stringify(datosParaGuardar)
          );
          
          console.log("✅ Datos guardados en localStorage correctamente");
        }
        
        toast({
          title: "¡Sincronización exitosa!",
          description: secciones.length > 0 ? `Se han extraído: ${secciones.join(', ')}` : 'Sincronización completada',
        });
        console.log("✅ Sincronización completada. Datos disponibles en:", {
          perfil: "Sección Perfil",
          finanzas: "Sección Finanzas y Contabilidad"
        });
      } else {
        throw new Error(response.error || response.message || "Error al sincronizar");
      }
    } catch (error: any) {
      console.error("Error al sincronizar con SII:", error);
      toast({
        variant: "destructive",
        title: "Error de sincronización",
        description: error.message || "No se pudo sincronizar con el SII. Verifica tu conexión.",
      });
    } finally {
      setSyncing(null);
    }
  };

  const handleDisconnect = (id: string) => {
    setConexiones((prev) =>
      prev.map((conn) => (conn.id === id ? { ...conn, conectado: false } : conn))
    );

    if (user) {
      const stored = localStorage.getItem(`conexiones_${user.id}`) || "{}";
      const conexionesGuardadas = JSON.parse(stored);
      conexionesGuardadas[id] = {
        conectado: false,
        fecha_desconexion: new Date().toISOString(),
      };
      localStorage.setItem(`conexiones_${user.id}`, JSON.stringify(conexionesGuardadas));
    }

    toast({
      title: "Desconectado",
      description: `Te has desconectado de ${getProveedor(id)?.nombre}`,
    });
  };

  // Cargar conexiones guardadas al montar
  useEffect(() => {
    if (user) {
      const stored = localStorage.getItem(`conexiones_${user.id}`);
      if (stored) {
        const conexionesGuardadas = JSON.parse(stored);
        setConexiones((prev) =>
          prev.map((conn) => ({
            ...conn,
            conectado: conexionesGuardadas[conn.id]?.conectado || false,
            sessionId: conexionesGuardadas[conn.id]?.sessionId,
            userInfo: conexionesGuardadas[conn.id]?.userInfo,
          }))
        );
      }
    }
  }, [user]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Conexiones</h2>
        <p className="text-muted-foreground">
          Conecta con servicios externos para sincronizar automáticamente tus datos
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {conexiones.map((proveedor) => {
          const Icon = proveedor.icon;
          return (
            <Card key={proveedor.id} className="relative">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg bg-gradient-hero flex items-center justify-center shadow-soft overflow-hidden">
                      {proveedor.id === "sii" && proveedor.logo ? (
                        <img
                          src={proveedor.logo}
                          alt={proveedor.nombre}
                          className="w-8 h-8 object-contain bg-white rounded"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : null}
                      {(!proveedor.logo || proveedor.id !== "sii") && (
                        <Icon className="h-6 w-6 text-primary-foreground" />
                      )}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{proveedor.nombre}</CardTitle>
                      <Badge
                        variant={proveedor.conectado ? "success" : "secondary"}
                        className="mt-2"
                      >
                        {proveedor.conectado ? (
                          <>
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            Conectado
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3 w-3 mr-1" />
                            Desconectado
                          </>
                        )}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="mb-4">{proveedor.descripcion}</CardDescription>
                
                {/* Mostrar información del usuario si está conectado */}
                {proveedor.conectado && proveedor.userInfo && (
                  <div className="mb-4 p-3 bg-muted/50 rounded-lg space-y-2">
                    <p className="text-sm font-semibold text-foreground">Información conectada:</p>
                    {proveedor.userInfo.nombre && (
                      <div className="flex items-start gap-2 text-sm">
                        <span className="text-muted-foreground min-w-[80px]">Nombre:</span>
                        <span className="font-medium flex-1">{proveedor.userInfo.nombre}</span>
                      </div>
                    )}
                    {proveedor.userInfo.rutCompleto && (
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-muted-foreground min-w-[80px]">RUT:</span>
                        <span className="font-medium">{proveedor.userInfo.rutCompleto}</span>
                      </div>
                    )}
                    {proveedor.userInfo.domicilio && (
                      <div className="flex items-start gap-2 text-sm">
                        <span className="text-muted-foreground min-w-[80px]">Domicilio:</span>
                        <span className="font-medium flex-1">{proveedor.userInfo.domicilio}</span>
                      </div>
                    )}
                    {proveedor.userInfo.correo && (
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-muted-foreground min-w-[80px]">Correo:</span>
                        <span className="font-medium">{proveedor.userInfo.correo}</span>
                      </div>
                    )}
                  </div>
                )}


                {proveedor.conectado ? (
                  <div className="space-y-2">
                    <Button
                      className="w-full"
                      onClick={() => handleSync(proveedor.id)}
                      disabled={syncing === proveedor.id || connecting === proveedor.id}
                    >
                      {syncing === proveedor.id ? (
                        <>
                          <div className="h-4 w-4 mr-2 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                          Sincronizando...
                        </>
                      ) : (
                        <>
                          <Link2 className="h-4 w-4 mr-2" />
                          Sincronizar datos
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => handleDisconnect(proveedor.id)}
                      disabled={connecting === proveedor.id || syncing === proveedor.id}
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Desconectar
                    </Button>
                  </div>
                ) : (
                  <Button
                    className="w-full"
                    onClick={() => handleOpenDialog(proveedor.id)}
                    disabled={connecting === proveedor.id}
                  >
                    {connecting === proveedor.id ? (
                      <>
                        <div className="h-4 w-4 mr-2 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                        Conectando...
                      </>
                    ) : (
                      <>
                        <Link2 className="h-4 w-4 mr-2" />
                        Conectar
                      </>
                    )}
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Modal de conexión */}
      {dialogOpen && (
        <ConexionDialog
          proveedor={getProveedor(dialogOpen)!}
          open={!!dialogOpen}
          onClose={handleCloseDialog}
          onConnect={handleConnect}
          credentials={credentials[dialogOpen] || { usuario: "", password: "" }}
          onCredentialsChange={(creds) => {
            setCredentials((prev) => ({
              ...prev,
              [dialogOpen]: creds,
            }));
          }}
          connecting={connecting === dialogOpen}
        />
      )}
    </div>
  );
};

interface ConexionDialogProps {
  proveedor: Conexion;
  open: boolean;
  onClose: () => void;
  onConnect: (id: string) => void;
  credentials: { usuario: string; password: string };
  onCredentialsChange: (creds: { usuario: string; password: string }) => void;
  connecting?: boolean;
}

const ConexionDialog = ({
  proveedor,
  open,
  onClose,
  onConnect,
  credentials,
  onCredentialsChange,
  connecting = false,
}: ConexionDialogProps) => {
  const Icon = proveedor.icon;

  const getLogoUrl = () => {
    switch (proveedor.id) {
      case "sii":
        return "https://www.sii.cl/favicon.ico";
      case "banco":
        return null; // Usar icono por defecto
      case "isapres":
        return null; // Usar icono por defecto
      default:
        return null;
    }
  };

  const getLogoComponent = () => {
    const logoUrl = getLogoUrl();
    if (logoUrl && proveedor.id === "sii") {
      return (
        <img
          src={logoUrl}
          alt={proveedor.nombre}
          className="w-12 h-12 object-contain"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      );
    }
    return <Icon className="h-8 w-8 text-primary-foreground" />;
  };

  const getFieldLabel = () => {
    switch (proveedor.id) {
      case "sii":
        return "RUT";
      case "banco":
        return "Número de cuenta";
      case "isapres":
        return "RUT o ID";
      default:
        return "Usuario";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-lg bg-gradient-hero flex items-center justify-center shadow-soft overflow-hidden">
              {getLogoComponent()}
            </div>
            <div>
              <DialogTitle>{proveedor.nombre}</DialogTitle>
              <DialogDescription className="mt-1">
                Ingresa tus credenciales para conectar
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="usuario">{getFieldLabel()}</Label>
            <Input
              id="usuario"
              value={credentials.usuario}
              onChange={(e) =>
                onCredentialsChange({ ...credentials, usuario: e.target.value })
              }
              placeholder={
                proveedor.id === "sii"
                  ? "12.345.678-9"
                  : proveedor.id === "banco"
                    ? "1234567890"
                    : "Tu usuario o ID"
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Contraseña</Label>
            <Input
              id="password"
              type="password"
              value={credentials.password}
              onChange={(e) =>
                onCredentialsChange({ ...credentials, password: e.target.value })
              }
              placeholder="Ingresa tu contraseña"
            />
          </div>
          <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded-lg">
            <p>
              <strong>Nota:</strong> Tus credenciales se almacenan de forma segura y encriptada.
              Solo se utilizan para sincronizar tus datos automáticamente.
            </p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={connecting}>
            Cancelar
          </Button>
          <Button onClick={() => onConnect(proveedor.id)} disabled={connecting}>
            {connecting ? (
              <>
                <div className="h-4 w-4 mr-2 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                Conectando...
              </>
            ) : (
              <>
                <Link2 className="h-4 w-4 mr-2" />
                Conectar
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

