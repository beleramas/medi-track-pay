import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { Activity, FileText, Building2, BarChart3, Calendar, User, DollarSign, Link2, FileBarChart, Settings, CreditCard, Calculator, Home, Receipt } from "lucide-react";
import { Link } from "react-router-dom";

interface DashboardSidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
}

const menuItems = [
  {
    title: "Principal",
    items: [
      {
        title: "Inicio",
        icon: Home,
        value: "inicio",
      },
    ],
  },
  {
    title: "Contabilidad",
    items: [
      {
        title: "Prestaciones",
        icon: FileText,
        value: "prestaciones",
      },
      {
        title: "Boletas y Facturas",
        icon: Receipt,
        value: "boletas",
      },
      {
        title: "Estadísticas",
        icon: BarChart3,
        value: "estadisticas",
      },
      {
        title: "Reportes",
        icon: FileBarChart,
        value: "reportes",
      },
    ],
  },
  {
    title: "Gestión",
    items: [
      {
        title: "Conexiones",
        icon: Link2,
        value: "conexiones",
      },
      {
        title: "Clínicas",
        icon: Building2,
        value: "clinicas",
      },
      {
        title: "Calendario",
        icon: Calendar,
        value: "calendario",
      },
    ],
  },
  {
    title: "Servicios",
    items: [
      {
        title: "Finanzas y Contabilidad",
        icon: Calculator,
        value: "finanzas",
      },
      {
        title: "BEPAMED Bank",
        icon: CreditCard,
        value: "bepamed-bank",
      },
    ],
  },
  {
    title: "Configuración",
    items: [
      {
        title: "Perfil",
        icon: User,
        value: "perfil",
      },
      {
        title: "Ajustes",
        icon: Settings,
        value: "ajustes",
      },
    ],
  },
];

export const DashboardSidebar = ({ activeSection, onSectionChange }: DashboardSidebarProps) => {
  return (
    <Sidebar>
      <SidebarHeader>
        <Link to="/" className="flex items-center gap-2 px-2">
          <div className="bg-gradient-hero p-2 rounded-lg shadow-soft">
            <Activity className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-lg font-bold bg-gradient-hero bg-clip-text text-transparent">
            BEPAMED
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        {menuItems.map((group) => (
          <SidebarGroup key={group.title}>
            <SidebarGroupLabel>{group.title}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <SidebarMenuItem key={item.value}>
                      <SidebarMenuButton
                        asChild
                        isActive={activeSection === item.value}
                        onClick={() => onSectionChange(item.value)}
                      >
                        <button>
                          <Icon />
                          <span>{item.title}</span>
                        </button>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <Link to="/">
                <DollarSign />
                <span>Plan Premium</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
};

