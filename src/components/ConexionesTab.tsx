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

  const handleConnect = (id: string) => {
    const creds = credentials[id];
    if (!creds || !creds.usuario || !creds.password) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Por favor completa todos los campos",
      });
      return;
    }

    // Simular conexión (en producción esto haría una llamada API)
    setConexiones((prev) =>
      prev.map((conn) => (conn.id === id ? { ...conn, conectado: true } : conn))
    );

    // Guardar en localStorage (en producción sería en la BD)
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
                {proveedor.conectado ? (
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => handleDisconnect(proveedor.id)}
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Desconectar
                  </Button>
                ) : (
                  <Button
                    className="w-full"
                    onClick={() => handleOpenDialog(proveedor.id)}
                  >
                    <Link2 className="h-4 w-4 mr-2" />
                    Conectar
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
}

const ConexionDialog = ({
  proveedor,
  open,
  onClose,
  onConnect,
  credentials,
  onCredentialsChange,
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
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={() => onConnect(proveedor.id)}>
            <Link2 className="h-4 w-4 mr-2" />
            Conectar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

