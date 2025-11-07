import { Building2, Activity } from "lucide-react";

const partners = [
  { name: "Clínica Las Condes", icon: Building2 },
  { name: "Clínica Alemana", icon: Building2 },
  { name: "Hospital Clínico", icon: Building2 },
  { name: "Isapres", icon: Activity },
  { name: "Banco de Chile", icon: Building2 },
  { name: "SII", icon: Building2 },
];

export const Partners = () => {
  return (
    <section className="py-16 bg-muted/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <p className="text-sm text-muted-foreground uppercase tracking-wide mb-4">
            Integraciones y Partners
          </p>
          <h3 className="text-2xl font-semibold">
            Conectamos con las principales instituciones del sector salud
          </h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 items-center">
          {partners.map((partner, index) => {
            const Icon = partner.icon;
            return (
              <div
                key={index}
                className="flex flex-col items-center justify-center p-6 rounded-lg border bg-background hover:shadow-md transition-all duration-300 hover:-translate-y-1"
              >
                <Icon className="h-8 w-8 text-muted-foreground mb-2" />
                <p className="text-sm font-medium text-center text-muted-foreground">
                  {partner.name}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};


