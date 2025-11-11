const stats = [
  { value: "500+", label: "Profesionales activos" },
  { value: "$2.5M", label: "Procesados mensualmente" },
  { value: "24/7", label: "Asistente de IA disponible" },
  { value: "99.9%", label: "Disponibilidad" },
];

export const Stats = () => {
  return (
    <section className="py-12 sm:py-16 md:py-20">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
          {stats.map((stat, index) => (
            <div key={index} className="text-center space-y-1 sm:space-y-2">
              <div className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold bg-gradient-hero bg-clip-text text-transparent">
                {stat.value}
              </div>
              <div className="text-xs sm:text-sm md:text-base text-muted-foreground px-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
