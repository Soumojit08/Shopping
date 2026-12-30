import { Link } from "react-router-dom";
import { IconArrowUpRight, IconPlus } from "@tabler/icons-react";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { products } from "@/lib/products";

const NewArrivals = () => {
  return (
    <section
      id="new-in"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-10 sm:py-24 lg:px-12 lg:py-28"
    >
      <div className="mb-10 flex flex-col justify-between gap-4 sm:mb-12 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
            New Arrivals
          </p>
          <h2 className="mt-3 font-heading text-2xl font-medium tracking-tight text-foreground sm:text-4xl">
            Season essentials
          </h2>
        </div>

        <Link
          to="/shop"
          className="group inline-flex w-fit items-center gap-1.5 border-b border-foreground/30 pb-1 text-xs font-medium tracking-widest text-foreground uppercase transition-colors duration-300 ease-out hover:border-foreground"
        >
          View all pieces
          <IconArrowUpRight
            stroke={1.5}
            className="size-3.5 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 sm:gap-y-12 lg:grid-cols-4">
        {products.map((item) => (
          <article key={item.code} className="group flex flex-col">
            <AspectRatio
              ratio={3 / 4}
              className={`overflow-hidden rounded-2xl border border-border/70 ${item.surface}`}
            >
              <div className="flex h-full flex-col justify-between p-5 transition-transform duration-500 ease-out group-hover:scale-105">
                <div className="flex items-start justify-between">
                  <span className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
                    {item.code}
                  </span>
                  {item.tag && (
                    <Badge
                      variant="outline"
                      className="bg-background/80 text-xs font-medium tracking-wider uppercase backdrop-blur-sm"
                    >
                      {item.tag}
                    </Badge>
                  )}
                </div>

                <div className="my-auto text-center">
                  <p className="font-heading text-xl font-medium tracking-tight text-foreground/85">
                    {item.name}
                  </p>
                  <p className="mt-1.5 text-xs tracking-wide text-muted-foreground">
                    {item.material}
                  </p>
                </div>

                <div className="flex justify-end">
                  <Button
                    size="sm"
                    variant="secondary"
                    className="rounded-full border border-border bg-background/90 text-xs font-medium tracking-wider uppercase opacity-95 backdrop-blur-sm transition-all duration-300 hover:bg-primary hover:text-primary-foreground sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    <IconPlus stroke={1.6} data-icon="inline-start" />
                    Quick add
                  </Button>
                </div>
              </div>
            </AspectRatio>

            <div className="mt-4 space-y-1.5 px-0.5">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-sm font-medium tracking-tight text-foreground">
                  {item.name}
                </h3>
                <span className="text-sm font-normal tabular-nums text-muted-foreground">
                  {item.price}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  {item.color}
                </span>
                <div className="flex items-center gap-1.5">
                  {item.swatches.map((swatch, idx) => (
                    <span
                      key={idx}
                      className={`size-2.5 rounded-full ${swatch}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default NewArrivals;
