const housePillars = [
  "Responsible Wool Standard",
  "Small-Batch Production",
  "30-Day Complimentary Returns",
  "Worldwide Express Shipping",
];

const HousePillars = () => {
  return (
    <section className="border-b border-border bg-background">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-3 px-4 py-5 text-xs font-medium tracking-wider text-muted-foreground uppercase sm:grid-cols-2 sm:gap-4 sm:px-10 md:grid-cols-4 lg:px-12">
        {housePillars.map((pillar) => (
          <div
            key={pillar}
            className="flex items-center justify-center text-center md:justify-start md:text-left"
          >
            {pillar}
          </div>
        ))}
      </div>
    </section>
  );
};

export default HousePillars;
