import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CreditCard, Save, Building2, Home, FileText, Receipt } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";

interface ProfileData {
  full_name: string;
  email: string;
  specialty: string | null;
  datos_bancarios?: {
    banco?: string;
    tipo_cuenta?: string;
    numero_cuenta?: string;
    rut?: string;
  };
}

export const PerfilTab = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<ProfileData>({
    full_name: "",
    email: "",
    specialty: "",
    datos_bancarios: {},
  });
  const [datosSII, setDatosSII] = useState<{
    actividadesEconomicas?: any[];
    bienesRaices?: any[];
    facturasEmitidas?: any[];
    facturasRecibidas?: any[];
    boletasEmitidas?: any[];
    boletasRecibidas?: any[];
    fecha_sincronizacion?: string;
  } | null>(null);

  useEffect(() => {
    if (user) {
      fetchProfile();
      // Cargar datos del SII sincronizados
      const stored = localStorage.getItem(`sii_sync_data_${user.id}`);
      if (stored) {
        try {
          setDatosSII(JSON.parse(stored));
        } catch (e) {
          console.error("Error loading SII data:", e);
        }
      }
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user!.id)
        .single();

      if (profileError && profileError.code !== "PGRST116") throw profileError;

      if (profileData) {
        let datosBancarios = {};
        try {
          const stored = localStorage.getItem(`profile_extended_${user!.id}`);
          if (stored) {
            const parsed = JSON.parse(stored);
            if (parsed.datos_bancarios) datosBancarios = parsed.datos_bancarios;
          }
        } catch (e) {
          console.error("Error loading from localStorage:", e);
        }

        setProfile({
          full_name: profileData.full_name || "",
          email: profileData.email || user!.email || "",
          specialty: profileData.specialty || "",
          datos_bancarios: datosBancarios,
        });
      } else {
        setProfile({
          full_name: user!.email?.split("@")[0] || "",
          email: user!.email || "",
          specialty: "",
          datos_bancarios: {},
        });
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudo cargar tu perfil.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!user) return;

    setSaving(true);
    try {
      const updateData: any = {
        id: user.id,
        email: user.email || profile.email,
        full_name: profile.full_name,
        specialty: profile.specialty || null,
        updated_at: new Date().toISOString(),
      };

      const { error: basicError } = await supabase.from("profiles").upsert({
        ...updateData,
      }, {
        onConflict: "id",
      });

      if (basicError) throw basicError;

      localStorage.setItem(
        `profile_extended_${user.id}`,
        JSON.stringify({
          datos_bancarios: profile.datos_bancarios || {},
        })
      );

      toast({
        title: "¡Perfil actualizado!",
        description: "Tus datos se han guardado correctamente.",
      });
    } catch (error: any) {
      console.error("Error saving profile:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "No se pudo guardar el perfil.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        Cargando perfil...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Mi Perfil</h2>
        <p className="text-muted-foreground">
          Gestiona tu información personal y datos bancarios
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Información Personal</CardTitle>
          <CardDescription>
            Actualiza tu información personal y profesional
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="full_name">Nombre Completo *</Label>
            <Input
              id="full_name"
              value={profile.full_name}
              onChange={(e) =>
                setProfile({ ...profile, full_name: e.target.value })
              }
              placeholder="Dr. Juan Pérez"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={profile.email}
              disabled
              className="bg-muted"
            />
            <p className="text-xs text-muted-foreground">
              El email no puede ser modificado
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="specialty">Especialidad</Label>
            <Input
              id="specialty"
              value={profile.specialty || ""}
              onChange={(e) =>
                setProfile({ ...profile, specialty: e.target.value })
              }
              placeholder="Ej: Cirugía General, Anestesiología"
            />
          </div>

          <Button onClick={handleSave} disabled={saving} className="w-full">
            <Save className="h-4 w-4 mr-2" />
            {saving ? "Guardando..." : "Guardar Cambios"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            <CardTitle>Datos Bancarios</CardTitle>
          </div>
          <CardDescription>
            Información para recibir tus pagos (esta información se guarda de forma segura)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="banco">Banco</Label>
            <Input
              id="banco"
              value={profile.datos_bancarios?.banco || ""}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  datos_bancarios: {
                    ...profile.datos_bancarios,
                    banco: e.target.value,
                  },
                })
              }
              placeholder="Ej: Banco de Chile, Banco Santander"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="tipo_cuenta">Tipo de Cuenta</Label>
            <Input
              id="tipo_cuenta"
              value={profile.datos_bancarios?.tipo_cuenta || ""}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  datos_bancarios: {
                    ...profile.datos_bancarios,
                    tipo_cuenta: e.target.value,
                  },
                })
              }
              placeholder="Ej: Cuenta Corriente, Cuenta Vista"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="numero_cuenta">Número de Cuenta</Label>
            <Input
              id="numero_cuenta"
              value={profile.datos_bancarios?.numero_cuenta || ""}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  datos_bancarios: {
                    ...profile.datos_bancarios,
                    numero_cuenta: e.target.value,
                  },
                })
              }
              placeholder="12345678"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="rut">RUT</Label>
            <Input
              id="rut"
              value={profile.datos_bancarios?.rut || ""}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  datos_bancarios: {
                    ...profile.datos_bancarios,
                    rut: e.target.value,
                  },
                })
              }
              placeholder="12.345.678-9"
            />
          </div>

          <Button onClick={handleSave} disabled={saving} className="w-full">
            <Save className="h-4 w-4 mr-2" />
            {saving ? "Guardando..." : "Guardar Cambios"}
          </Button>
        </CardContent>
      </Card>

      {/* Datos del SII */}
      {datosSII ? (
        <div className="space-y-4">
          {/* Actividades Económicas - Siempre mostrar */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                <CardTitle>Actividades Económicas</CardTitle>
              </div>
              <CardDescription>
                {datosSII.actividadesEconomicas && datosSII.actividadesEconomicas.length > 0
                  ? `${datosSII.actividadesEconomicas.length} actividad(es) registrada(s) en el SII`
                  : "No hay actividades económicas registradas en el SII"}
                {datosSII.fecha_sincronizacion && (
                  <span className="block mt-1 text-xs">
                    Última sincronización: {new Date(datosSII.fecha_sincronizacion).toLocaleString('es-CL')}
                  </span>
                )}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {datosSII.actividadesEconomicas && datosSII.actividadesEconomicas.length > 0 ? (
                <ScrollArea className="h-[300px]">
                  <div className="space-y-3">
                    {datosSII.actividadesEconomicas.map((actividad: any, idx: number) => (
                      <div key={idx} className="p-3 bg-muted/50 rounded-lg border">
                        <div className="font-medium text-sm mb-2">
                          {actividad.actividad || actividad.Actividad || 'N/A'}
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs text-muted-foreground">
                          <div>
                            <span className="font-medium">Código:</span> {actividad.codigo || actividad.Código || 'N/A'}
                          </div>
                          <div>
                            <span className="font-medium">Categoría:</span> {actividad.categoria_tributaria || actividad['Categoría tributaria'] || 'N/A'}
                          </div>
                          <div>
                            <span className="font-medium">Afecta IVA:</span> {actividad.afecta_iva || actividad['Afecta IVA'] || 'N/A'}
                          </div>
                          <div>
                            <span className="font-medium">Desde:</span> {actividad.a_partir_de || actividad['A partir de'] || 'N/A'}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No tienes actividades económicas registradas en el SII.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Bienes Raíces - Siempre mostrar */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Home className="h-5 w-5" />
                <CardTitle>Bienes Raíces</CardTitle>
              </div>
              <CardDescription>
                {datosSII.bienesRaices && datosSII.bienesRaices.length > 0
                  ? `${datosSII.bienesRaices.length} propiedad(es) registrada(s) en el SII`
                  : "No hay bienes raíces registrados en el SII"}
                {datosSII.fecha_sincronizacion && (
                  <span className="block mt-1 text-xs">
                    Última sincronización: {new Date(datosSII.fecha_sincronizacion).toLocaleString('es-CL')}
                  </span>
                )}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {datosSII.bienesRaices && datosSII.bienesRaices.length > 0 ? (
                <ScrollArea className="h-[300px]">
                  <div className="space-y-3">
                    {datosSII.bienesRaices.map((bien: any, idx: number) => (
                      <div key={idx} className="p-3 bg-muted/50 rounded-lg border">
                        <div className="font-medium text-sm mb-2">
                          Rol: {bien.rol || bien.Rol || 'N/A'}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-muted-foreground">
                          {bien.comuna || bien.Comuna ? (
                            <div>
                              <span className="font-medium">Comuna:</span> {bien.comuna || bien.Comuna}
                            </div>
                          ) : null}
                          {bien.direccion || bien.Dirección ? (
                            <div>
                              <span className="font-medium">Dirección:</span> {bien.direccion || bien.Dirección}
                            </div>
                          ) : null}
                          {bien.destino || bien.Destino ? (
                            <div>
                              <span className="font-medium">Destino:</span> {bien.destino || bien.Destino}
                            </div>
                          ) : null}
                          {bien.cuotas_vencidas_por_pagar || bien['Cuotas Vencidas por pagar'] ? (
                            <div>
                              <span className="font-medium">Cuotas Vencidas:</span> {bien.cuotas_vencidas_por_pagar || bien['Cuotas Vencidas por pagar']}
                            </div>
                          ) : null}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No tienes bienes raíces registrados en el SII.
                </p>
              )}
            </CardContent>
          </Card>

        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Datos del SII</CardTitle>
            <CardDescription>
              Sincroniza tus datos desde la sección "Conexiones"
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground text-center py-4">
              No hay datos sincronizados del SII. Ve a "Conexiones" y haz clic en "Sincronizar datos" para extraer tu información.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

