import { createContext, useContext, useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";

// Dummy user type that mimics Supabase User shape
interface DemoUser {
  id: string;
  email: string;
  user_metadata: { full_name: string };
}

interface AuthContextType {
  user: DemoUser | null;
  session: any;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Generate a deterministic ID from email
const emailToId = (email: string) => {
  let hash = 0;
  for (let i = 0; i < email.length; i++) {
    const char = email.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return "demo-" + Math.abs(hash).toString(16).padStart(8, "0") + "-0000-0000-0000-000000000000";
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<DemoUser | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Check for existing session in localStorage
  useEffect(() => {
    const stored = localStorage.getItem("bepamed_demo_user");
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem("bepamed_demo_user");
      }
    }
    setLoading(false);
  }, []);

  const signIn = async (email: string, _password: string) => {
    const demoUser: DemoUser = {
      id: emailToId(email),
      email,
      user_metadata: { full_name: email.split("@")[0] },
    };
    localStorage.setItem("bepamed_demo_user", JSON.stringify(demoUser));
    setUser(demoUser);

    toast({
      title: "¡Bienvenido!",
      description: "Has iniciado sesión correctamente.",
    });
    return { error: null };
  };

  const signUp = async (email: string, _password: string, fullName: string) => {
    const demoUser: DemoUser = {
      id: emailToId(email),
      email,
      user_metadata: { full_name: fullName },
    };
    localStorage.setItem("bepamed_demo_user", JSON.stringify(demoUser));
    // Flag as demo session so Dashboard seeds data
    localStorage.setItem("bepamed_demo_session", "true");
    setUser(demoUser);

    toast({
      title: "¡Bienvenido!",
      description: "Tu cuenta ha sido creada exitosamente.",
    });
    return { error: null };
  };

  const signOut = async () => {
    localStorage.removeItem("bepamed_demo_user");
    setUser(null);
    toast({
      title: "Sesión cerrada",
      description: "Has cerrado sesión correctamente.",
    });
  };

  return (
    <AuthContext.Provider value={{ user, session: user ? {} : null, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
