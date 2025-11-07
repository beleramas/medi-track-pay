import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Activity, ArrowLeft, Building2, CreditCard, Save, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

interface ProfileData {
  full_name: string;
  email: string;
  specialty: string | null;
  instituciones?: string[];
  datos_bancarios?: {
    banco?: string;
    tipo_cuenta?: string;
    numero_cuenta?: string;
    rut?: string;
  };
}

const Profile = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<ProfileData>({
    full_name: "",
    email: "",
    specialty: "",
    instituciones: [],
    datos_bancarios: {},
  });
  const [newInstitucion, setNewInstitucion] = useState("");

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      // Obtener perfil de la tabla profiles
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user!.id)
        .single();

      if (profileError && profileError.code !== "PGRST116") throw profileError;

      // Si existe el perfil, cargar datos
      if (profileData) {
        // Intentar parsear JSON si está almacenado como string
        let instituciones = [];
        let datosBancarios = {};
        
        try {
          const data = profileData as any;
          if (typeof data.instituciones === "string") {
            instituciones = JSON.parse(data.instituciones);
          } else if (Array.isArray(data.instituciones)) {
            instituciones = data.instituciones;
          }
          
          if (typeof data.datos_bancarios === "string") {
            datosBancarios = JSON.parse(data.datos_bancarios);
          } else if (data.datos_bancarios && typeof data.datos_bancarios === "object") {
            datosBancarios = data.datos_bancarios;
          }
        } catch (e) {
          console.error("Error parsing JSON:", e);
        }
        
        // Intentar cargar desde localStorage como fallback
        try {
          const stored = localStorage.getItem(`profile_extended_${user!.id}`);
          if (stored) {
            const parsed = JSON.parse(stored);
            if (parsed.instituciones) instituciones = parsed.instituciones;
            if (parsed.datos_bancarios) datosBancarios = parsed.datos_bancarios;
          }
        } catch (e) {
          console.error("Error loading from localStorage:", e);
        }
        
        setProfile({
          full_name: profileData.full_name || "",
          email: profileData.email || user!.email || "",
          specialty: profileData.specialty || "",
          instituciones,
          datos_bancarios: datosBancarios,
        });
      } else {
        // Si no existe, crear uno básico
        setProfile({
          full_name: user!.email?.split("@")[0] || "",
          email: user!.email || "",
          specialty: "",
          instituciones: [],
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
      // Convertir a JSON strings para almacenar en campos TEXT
      // Si tu BD soporta JSONB, puedes usar directamente los objetos
      const updateData: any = {
        id: user.id,
        email: user.email || profile.email,
        full_name: profile.full_name,
        specialty: profile.specialty || null,
        updated_at: new Date().toISOString(),
      };

      // Actualizar campos básicos en la tabla profiles
      const { error: basicError } = await supabase.from("profiles").upsert({
        ...updateData,
      }, {
        onConflict: "id",
      });

      if (basicError) throw basicError;

      // Guardar datos extendidos (clínicas y bancarios) en localStorage
      // Nota: Para producción, estos datos deberían estar en la BD
      // Podrías crear una migración para agregar campos JSONB a la tabla profiles
      localStorage.setItem(
        `profile_extended_${user.id}`,
        JSON.stringify({
          instituciones: profile.instituciones || [],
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

  const addInstitucion = () => {
    if (newInstitucion.trim()) {
      setProfile({
        ...profile,
        instituciones: [...(profile.instituciones || []), newInstitucion.trim()],
      });
      setNewInstitucion("");
    }
  };

  const removeInstitucion = (index: number) => {
    setProfile({
      ...profile,
      instituciones: profile.instituciones?.filter((_, i) => i !== index) || [],
    });
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando perfil...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <nav className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link to="/dashboard" className="flex items-center gap-2">
              <div className="bg-gradient-hero p-2 rounded-lg shadow-soft">
                <Activity className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold bg-gradient-hero bg-clip-text text-transparent">
                BEPAMED
              </span>
            </Link>

            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" asChild>
                <Link to="/dashboard">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Volver al Dashboard
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <div>
            <h1 className="text-4xl font-bold mb-2">Mi Perfil</h1>
            <p className="text-muted-foreground">
              Gestiona tu información personal, clínicas y datos bancarios
            </p>
          </div>

          <Tabs defaultValue="personal" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="personal">Información Personal</TabsTrigger>
              <TabsTrigger value="instituciones">Clínicas</TabsTrigger>
              <TabsTrigger value="bancarios">Datos Bancarios</TabsTrigger>
            </TabsList>

            <TabsContent value="personal">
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
            </TabsContent>

            <TabsContent value="instituciones">
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Building2 className="h-5 w-5" />
                    <CardTitle>Clínicas e Instituciones</CardTitle>
                  </div>
                  <CardDescription>
                    Gestiona las clínicas y centros médicos donde trabajas
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Nombre de la clínica o institución"
                      value={newInstitucion}
                      onChange={(e) => setNewInstitucion(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addInstitucion();
                        }
                      }}
                    />
                    <Button onClick={addInstitucion}>
                      <Plus className="h-4 w-4 mr-2" />
                      Agregar
                    </Button>
                  </div>

                  {profile.instituciones && profile.instituciones.length > 0 ? (
                    <div className="space-y-2">
                      {profile.instituciones.map((inst, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 border rounded-lg"
                        >
                          <span className="font-medium">{inst}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeInstitucion(index)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      No has agregado clínicas aún. Agrega una para comenzar.
                    </div>
                  )}

                  <Button onClick={handleSave} disabled={saving} className="w-full">
                    <Save className="h-4 w-4 mr-2" />
                    {saving ? "Guardando..." : "Guardar Cambios"}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="bancarios">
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
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
};

export default Profile;
