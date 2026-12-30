import { Link } from "react-router-dom";
import { IconArrowRight } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const atelierStats = [
  { value: "100%", label: "Traceable natural fibres" },
  { value: "14", label: "Family-owned mills" },
  { value: "04", label: "Editions per year" },
];

const HousePhilosophy = () => {
  return (
    <section id="house" className="scroll-mt-20 border-t border-border bg-background">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:gap-12 sm:px-10 sm:py-24 lg:grid-cols-12 lg:items-start lg:gap-16 lg:px-12 lg:py-32">
        <div className="lg:col-span-6">
          <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
            The House
          </p>
          <h2 className="mt-4 font-heading text-3xl leading-tight font-medium tracking-tighter text-balance text-foreground sm:text-5xl">
            Fewer pieces, cut with greater intent.
          </h2>
        </div>

        <div className="lg:col-span-6 lg:pt-8">
          <p className="max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
            Every Spitty garment begins at the mill. We partner directly with
            family-run weavers across Italy and Portugal to source heavyweight
            cottons, brushed alpaca, and double-faced wool built to soften with
            years of wear.
          </p>

          <Separator className="my-8 sm:my-10" />

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {atelierStats.map((stat) => (
              <div key={stat.label}>
                <p className="font-heading text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-1.5 text-xs leading-snug text-muted-foreground">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 sm:mt-10">
            <Button
              variant="outline"
              size="lg"
              nativeButton={false}
              render={<Link to="/shop" />}
              className="w-full px-6 text-xs font-medium tracking-widest uppercase transition-colors duration-300 sm:w-auto"
            >
              Explore the collection
              <IconArrowRight stroke={1.5} data-icon="inline-end" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HousePhilosophy;
