const stats = [
  { value: "500+", label: "Profesionales activos" },
  { value: "$2.5M", label: "Procesados mensualmente" },
  { value: "15+", label: "Clínicas integradas" },
  { value: "99.9%", label: "Disponibilidad" },
];

export const Stats = () => {
  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <div key={index} className="text-center space-y-2">
              <div className="text-4xl lg:text-5xl font-bold bg-gradient-hero bg-clip-text text-transparent">
                {stat.value}
              </div>
              <div className="text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
