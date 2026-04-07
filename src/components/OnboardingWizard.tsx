import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  User,
  Building2,
  Database,
  Trash2,
  Plus,
  CheckCircle2,
  Link,
  FileSpreadsheet,
  PlayCircle,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";

interface OnboardingWizardProps {
  onComplete: () => void;
  userName: string;
  userId: string;
}

interface Clinica {
  id: string;
  nombre: string;
  formatoTrabajo: string;
  contacto: string;
}

const SPECIALTIES = [
  "Medicina General",
  "Cardiología",
  "Dermatología",
  "Ginecología",
  "Neurología",
  "Oftalmología",
  "Pediatría",
  "Traumatología",
  "Cirugía General",
  "Urología",
  "Anestesiología",
  "Otra",
];

const FORMATOS_TRABAJO = ["Honorarios", "Contrato", "Porcentaje", "Mixto"];

const STEPS = [
  { number: 1, label: "Datos Personales", icon: User },
  { number: 2, label: "Tus Clínicas", icon: Building2 },
  { number: 3, label: "Primeros Datos", icon: Database },
];

export default function OnboardingWizard({
  onComplete,
  userName,
  userId,
}: OnboardingWizardProps) {
  const { toast } = useToast();

  // Step tracking
  const [currentStep, setCurrentStep] = useState(1);

  // Step 1 state
  const [fullName, setFullName] = useState(userName || "");
  const [specialty, setSpecialty] = useState("");
  const [rut, setRut] = useState("");

  // Step 2 state
  const [clinicas, setClinicas] = useState<Clinica[]>([]);
  const [newClinicaNombre, setNewClinicaNombre] = useState("");
  const [newClinicaFormato, setNewClinicaFormato] = useState("");
  const [newClinicaContacto, setNewClinicaContacto] = useState("");
  const [addingClinica, setAddingClinica] = useState(false);

  // Step 3 state
  const [step3Selection, setStep3Selection] = useState<string | null>(null);

  // Loading
  const [isCompleting, setIsCompleting] = useState(false);

  const progressValue = ((currentStep - 1) / (STEPS.length - 1)) * 100;

  // ── Step 1 helpers ──────────────────────────────────────────────────────────

  const canProceedStep1 = fullName.trim() !== "" && specialty !== "";

  const handleNextStep1 = () => {
    if (!canProceedStep1) {
      toast({
        title: "Campos requeridos",
        description: "Por favor ingresa tu nombre completo y especialidad.",
        variant: "destructive",
      });
      return;
    }
    setCurrentStep(2);
  };

  // ── Step 2 helpers ──────────────────────────────────────────────────────────

  const handleAddClinica = () => {
    if (!newClinicaNombre.trim() || !newClinicaFormato) {
      toast({
        title: "Campos requeridos",
        description: "El nombre de la clínica y el formato de trabajo son obligatorios.",
        variant: "destructive",
      });
      return;
    }
    const newClinica: Clinica = {
      id: crypto.randomUUID(),
      nombre: newClinicaNombre.trim(),
      formatoTrabajo: newClinicaFormato,
      contacto: newClinicaContacto.trim(),
    };
    setClinicas((prev) => [...prev, newClinica]);
    setNewClinicaNombre("");
    setNewClinicaFormato("");
    setNewClinicaContacto("");
    setAddingClinica(false);
  };

  const handleDeleteClinica = (id: string) => {
    setClinicas((prev) => prev.filter((c) => c.id !== id));
  };

  const canProceedStep2 = clinicas.length >= 1;

  const handleNextStep2 = () => {
    if (!canProceedStep2) {
      toast({
        title: "Se requiere al menos una clínica",
        description: "Agrega al menos una clínica donde trabajas para continuar.",
        variant: "destructive",
      });
      return;
    }
    setCurrentStep(3);
  };

  // ── Completion ──────────────────────────────────────────────────────────────

  const handleComplete = async () => {
    setIsCompleting(true);
    try {
      // Update profile specialty in Supabase
      const { error } = await supabase
        .from("profiles")
        .update({ specialty })
        .eq("id", userId);

      if (error) {
        console.error("Error updating profile:", error);
        toast({
          title: "Error al guardar",
          description: "No se pudo actualizar tu perfil. Por favor intenta de nuevo.",
          variant: "destructive",
        });
        setIsCompleting(false);
        return;
      }

      // Save clinics to localStorage
      localStorage.setItem(`clinicas_${userId}`, JSON.stringify(clinicas));

      // Mark onboarding as complete
      localStorage.setItem(`onboarding_complete_${userId}`, "true");

      toast({
        title: "¡Perfil completado!",
        description: "Tu cuenta BEPAMED está lista.",
      });

      onComplete();
    } catch (err) {
      console.error("Unexpected error during onboarding completion:", err);
      toast({
        title: "Error inesperado",
        description: "Ocurrió un error. Por favor intenta de nuevo.",
        variant: "destructive",
      });
    } finally {
      setIsCompleting(false);
    }
  };

  // ── Render helpers ──────────────────────────────────────────────────────────

  const formatoBadgeColor: Record<string, string> = {
    Honorarios: "bg-blue-100 text-blue-700",
    Contrato: "bg-green-100 text-green-700",
    Porcentaje: "bg-purple-100 text-purple-700",
    Mixto: "bg-orange-100 text-orange-700",
  };

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl flex flex-col gap-0 animate-in fade-in-0 zoom-in-95 duration-300">
        {/* Header card */}
        <div className="bg-gradient-to-r from-blue-600 to-cyan-500 rounded-t-2xl px-8 py-6 text-white">
          <p className="text-blue-100 text-sm font-medium uppercase tracking-widest mb-1">
            Bienvenido a
          </p>
          <h1 className="text-3xl font-bold tracking-tight">BEPAMED</h1>
          <p className="mt-1 text-blue-100 text-base">
            ¡Bienvenido a BEPAMED,{" "}
            <span className="font-semibold text-white">
              {userName || "profesional"}
            </span>
            ! Configuremos tu cuenta en unos minutos.
          </p>

          {/* Step indicators */}
          <div className="mt-5 flex items-center gap-0">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isCompleted = currentStep > step.number;
              const isActive = currentStep === step.number;
              return (
                <div key={step.number} className="flex items-center">
                  <div className="flex flex-col items-center gap-1">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                        isCompleted
                          ? "bg-white border-white"
                          : isActive
                          ? "bg-white/20 border-white"
                          : "bg-transparent border-white/40"
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-5 h-5 text-blue-600" />
                      ) : (
                        <Icon
                          className={`w-4 h-4 ${
                            isActive ? "text-white" : "text-white/50"
                          }`}
                        />
                      )}
                    </div>
                    <span
                      className={`text-xs font-medium hidden sm:block ${
                        isActive ? "text-white" : "text-white/60"
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                  {idx < STEPS.length - 1 && (
                    <div
                      className={`h-0.5 w-16 sm:w-24 mx-2 mb-4 rounded transition-all duration-500 ${
                        currentStep > step.number
                          ? "bg-white"
                          : "bg-white/30"
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Progress bar */}
          <div className="mt-4">
            <Progress
              value={progressValue}
              className="h-1.5 bg-white/30 [&>div]:bg-white [&>div]:transition-all [&>div]:duration-500"
            />
            <p className="mt-1.5 text-xs text-blue-100 text-right">
              Paso {currentStep} de {STEPS.length}
            </p>
          </div>
        </div>

        {/* Content card */}
        <Card className="rounded-t-none rounded-b-2xl border-t-0 shadow-2xl">
          <CardContent className="p-8">
            {/* ── STEP 1 ── */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <div>
                  <CardTitle className="text-xl text-gray-800">
                    Datos Personales
                  </CardTitle>
                  <CardDescription className="mt-1">
                    Completa tu información profesional para comenzar.
                  </CardDescription>
                </div>

                <Separator />

                <div className="space-y-4">
                  {/* Full name */}
                  <div className="space-y-1.5">
                    <Label htmlFor="fullName">
                      Nombre completo{" "}
                      <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="fullName"
                      placeholder="Ej. Dr. Juan Pérez Soto"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>

                  {/* Specialty */}
                  <div className="space-y-1.5">
                    <Label htmlFor="specialty">
                      Especialidad <span className="text-red-500">*</span>
                    </Label>
                    <Select value={specialty} onValueChange={setSpecialty}>
                      <SelectTrigger id="specialty">
                        <SelectValue placeholder="Selecciona tu especialidad" />
                      </SelectTrigger>
                      <SelectContent>
                        {SPECIALTIES.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* RUT */}
                  <div className="space-y-1.5">
                    <Label htmlFor="rut">
                      RUT{" "}
                      <span className="text-gray-400 text-xs font-normal">
                        (para SII, opcional por ahora)
                      </span>
                    </Label>
                    <Input
                      id="rut"
                      placeholder="Ej. 12.345.678-9"
                      value={rut}
                      onChange={(e) => setRut(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    onClick={handleNextStep1}
                    disabled={!canProceedStep1}
                    className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white hover:from-blue-700 hover:to-cyan-600 gap-2"
                  >
                    Siguiente
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* ── STEP 2 ── */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div>
                  <CardTitle className="text-xl text-gray-800">
                    Tus Clínicas
                  </CardTitle>
                  <CardDescription className="mt-1">
                    Agrega los lugares donde trabajas. Podrás añadir más
                    después.
                  </CardDescription>
                </div>

                <Separator />

                {/* Existing clinics */}
                {clinicas.length > 0 && (
                  <div className="space-y-2">
                    {clinicas.map((clinica) => (
                      <div
                        key={clinica.id}
                        className="flex items-center justify-between p-3 rounded-lg border bg-gray-50 gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Building2 className="w-4 h-4 text-blue-500 shrink-0" />
                          <div className="min-w-0">
                            <p className="font-medium text-gray-800 truncate">
                              {clinica.nombre}
                            </p>
                            {clinica.contacto && (
                              <p className="text-xs text-gray-500 truncate">
                                {clinica.contacto}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                              formatoBadgeColor[clinica.formatoTrabajo] ||
                              "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {clinica.formatoTrabajo}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-7 h-7 text-red-400 hover:text-red-600 hover:bg-red-50"
                            onClick={() => handleDeleteClinica(clinica.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add clinic form */}
                {addingClinica ? (
                  <div className="border rounded-xl p-4 space-y-3 bg-blue-50/50 border-blue-200">
                    <p className="text-sm font-semibold text-blue-700">
                      Nueva clínica
                    </p>
                    <div className="space-y-1.5">
                      <Label htmlFor="clinicaNombre">
                        Nombre de la clínica{" "}
                        <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="clinicaNombre"
                        placeholder="Ej. Clínica Las Condes"
                        value={newClinicaNombre}
                        onChange={(e) => setNewClinicaNombre(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="clinicaFormato">
                        Formato de trabajo{" "}
                        <span className="text-red-500">*</span>
                      </Label>
                      <Select
                        value={newClinicaFormato}
                        onValueChange={setNewClinicaFormato}
                      >
                        <SelectTrigger id="clinicaFormato">
                          <SelectValue placeholder="Selecciona formato" />
                        </SelectTrigger>
                        <SelectContent>
                          {FORMATOS_TRABAJO.map((f) => (
                            <SelectItem key={f} value={f}>
                              {f}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="clinicaContacto">
                        Contacto{" "}
                        <span className="text-gray-400 text-xs font-normal">
                          (opcional)
                        </span>
                      </Label>
                      <Input
                        id="clinicaContacto"
                        placeholder="Ej. administracion@clinica.cl"
                        value={newClinicaContacto}
                        onChange={(e) => setNewClinicaContacto(e.target.value)}
                      />
                    </div>
                    <div className="flex gap-2 pt-1">
                      <Button
                        onClick={handleAddClinica}
                        size="sm"
                        className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white hover:from-blue-700 hover:to-cyan-600 gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Agregar
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setAddingClinica(false);
                          setNewClinicaNombre("");
                          setNewClinicaFormato("");
                          setNewClinicaContacto("");
                        }}
                      >
                        Cancelar
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    className="w-full border-dashed border-blue-300 text-blue-600 hover:bg-blue-50 hover:border-blue-400 gap-2"
                    onClick={() => setAddingClinica(true)}
                  >
                    <Plus className="w-4 h-4" />
                    Agregar clínica
                  </Button>
                )}

                {clinicas.length === 0 && !addingClinica && (
                  <p className="text-center text-sm text-gray-400">
                    Aún no has agregado ninguna clínica.
                  </p>
                )}

                <Separator />

                <div className="flex justify-between pt-1">
                  <Button
                    variant="ghost"
                    onClick={() => setCurrentStep(1)}
                    className="gap-2 text-gray-500"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Atrás
                  </Button>
                  <Button
                    onClick={handleNextStep2}
                    disabled={!canProceedStep2}
                    className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white hover:from-blue-700 hover:to-cyan-600 gap-2"
                  >
                    Siguiente
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* ── STEP 3 ── */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div>
                  <CardTitle className="text-xl text-gray-800">
                    Primeros Datos
                  </CardTitle>
                  <CardDescription className="mt-1">
                    ¿Cómo quieres comenzar? Puedes cambiar esto más tarde.
                  </CardDescription>
                </div>

                <Separator />

                <div className="grid grid-cols-1 gap-3">
                  {/* Option: Conectar SII */}
                  <button
                    type="button"
                    onClick={() =>
                      setStep3Selection(
                        step3Selection === "sii" ? null : "sii"
                      )
                    }
                    className={`w-full text-left rounded-xl border-2 p-4 transition-all duration-200 focus:outline-none ${
                      step3Selection === "sii"
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-blue-300 hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                          step3Selection === "sii"
                            ? "bg-blue-500"
                            : "bg-blue-100"
                        }`}
                      >
                        <Link
                          className={`w-5 h-5 ${
                            step3Selection === "sii"
                              ? "text-white"
                              : "text-blue-600"
                          }`}
                        />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">
                          Conectar SII
                        </p>
                        <p className="text-sm text-gray-500 mt-0.5">
                          Importa tus boletas y facturas directamente desde el
                          SII.
                        </p>
                        {step3Selection === "sii" && (
                          <p className="text-sm text-blue-600 mt-2 font-medium">
                            Puedes conectar el SII más tarde desde{" "}
                            <span className="font-bold">Conexiones</span> en el
                            menú principal.
                          </p>
                        )}
                      </div>
                    </div>
                  </button>

                  {/* Option: Importar CSV */}
                  <button
                    type="button"
                    onClick={() =>
                      setStep3Selection(
                        step3Selection === "csv" ? null : "csv"
                      )
                    }
                    className={`w-full text-left rounded-xl border-2 p-4 transition-all duration-200 focus:outline-none ${
                      step3Selection === "csv"
                        ? "border-cyan-500 bg-cyan-50"
                        : "border-gray-200 hover:border-cyan-300 hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                          step3Selection === "csv"
                            ? "bg-cyan-500"
                            : "bg-cyan-100"
                        }`}
                      >
                        <FileSpreadsheet
                          className={`w-5 h-5 ${
                            step3Selection === "csv"
                              ? "text-white"
                              : "text-cyan-600"
                          }`}
                        />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">
                          Importar CSV
                        </p>
                        <p className="text-sm text-gray-500 mt-0.5">
                          Sube un archivo CSV con tus prestaciones anteriores.
                        </p>
                        {step3Selection === "csv" && (
                          <p className="text-sm text-cyan-600 mt-2 font-medium">
                            Puedes importar un CSV más tarde desde{" "}
                            <span className="font-bold">Prestaciones</span> en
                            el menú principal.
                          </p>
                        )}
                      </div>
                    </div>
                  </button>

                  {/* Option: Empezar vacío */}
                  <button
                    type="button"
                    onClick={() =>
                      setStep3Selection(
                        step3Selection === "empty" ? null : "empty"
                      )
                    }
                    className={`w-full text-left rounded-xl border-2 p-4 transition-all duration-200 focus:outline-none ${
                      step3Selection === "empty"
                        ? "border-green-500 bg-green-50"
                        : "border-gray-200 hover:border-green-300 hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                          step3Selection === "empty"
                            ? "bg-green-500"
                            : "bg-green-100"
                        }`}
                      >
                        <PlayCircle
                          className={`w-5 h-5 ${
                            step3Selection === "empty"
                              ? "text-white"
                              : "text-green-600"
                          }`}
                        />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">
                          Empezar vacío
                        </p>
                        <p className="text-sm text-gray-500 mt-0.5">
                          Comienza sin datos y registra tus prestaciones
                          manualmente.
                        </p>
                        {step3Selection === "empty" && (
                          <p className="text-sm text-green-600 mt-2 font-medium">
                            ¡Perfecto! Irás directo al dashboard y podrás
                            empezar a registrar.
                          </p>
                        )}
                      </div>
                    </div>
                  </button>
                </div>

                <Separator />

                <div className="flex justify-between pt-1">
                  <Button
                    variant="ghost"
                    onClick={() => setCurrentStep(2)}
                    className="gap-2 text-gray-500"
                    disabled={isCompleting}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Atrás
                  </Button>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={handleComplete}
                      disabled={isCompleting}
                      className="text-gray-500"
                    >
                      {isCompleting ? "Guardando..." : "Omitir"}
                    </Button>
                    <Button
                      onClick={handleComplete}
                      disabled={isCompleting}
                      className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white hover:from-blue-700 hover:to-cyan-600 gap-2"
                    >
                      {isCompleting ? (
                        "Guardando..."
                      ) : (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          Ir al Dashboard
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
