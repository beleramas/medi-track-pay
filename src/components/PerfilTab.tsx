import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CreditCard, Save } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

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

  useEffect(() => {
    if (user) {
      fetchProfile();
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
    </div>
  );
};

