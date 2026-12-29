import { Link } from "react-router-dom";
import {
  IconArrowRight,
  IconArrowUpRight,
  IconPlus,
} from "@tabler/icons-react";
import Navbar from "@/components/shared/Navbar";
import Hero from "@/components/home/Hero";
import Footer from "@/components/shared/Footer";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { categories, products } from "@/lib/products";

const housePillars = [
  "Responsible Wool Standard",
  "Small-Batch Production",
  "30-Day Complimentary Returns",
  "Worldwide Express Shipping",
];

const atelierStats = [
  { value: "100%", label: "Traceable natural fibres" },
  { value: "14", label: "Family-owned mills" },
  { value: "04", label: "Editions per year" },
];

const Home = () => {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1">
        <Hero />

        {/* Subtle brand assurances strip */}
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

        {/* New Arrivals product showcase */}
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

        {/* Shop by Category editorial triptych */}
        <section
          id="categories"
          className="mx-auto max-w-7xl px-4 pb-16 sm:px-10 sm:pb-24 lg:px-12 lg:pb-28"
        >
          <div className="mb-8 flex items-end justify-between sm:mb-10">
            <div>
              <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
                Categories
              </p>
              <h2 className="mt-3 font-heading text-2xl font-medium tracking-tight text-foreground sm:text-4xl">
                Curated wardrobe
              </h2>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3 md:gap-5">
            {categories.map((cat) => (
              <Link
                key={cat.index}
                to={`/shop?category=${cat.slug}`}
                className={`group flex min-h-64 flex-col justify-between rounded-3xl border p-6 transition-all duration-300 ease-out hover:-translate-y-0.5 sm:min-h-96 sm:p-9 ${cat.surface} ${cat.borderColor}`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-medium tracking-widest uppercase ${cat.mutedText}`}
                  >
                    {cat.index}
                  </span>
                  <span
                    className={`text-xs font-medium tracking-widest uppercase ${cat.mutedText}`}
                  >
                    {cat.count}
                  </span>
                </div>

                <div className="mt-10 sm:mt-0">
                  <h3 className="font-heading text-2xl font-medium tracking-tight sm:text-4xl">
                    {cat.title}
                  </h3>
                  <p
                    className={`mt-3 max-w-xs text-sm leading-relaxed ${cat.mutedText}`}
                  >
                    {cat.subtitle}
                  </p>
                  <div className="mt-6 inline-flex items-center gap-2 text-xs font-medium tracking-widest uppercase sm:mt-7">
                    <span>Explore</span>
                    <IconArrowRight
                      stroke={1.5}
                      className="size-3.5 transition-transform duration-300 ease-out group-hover:translate-x-1"
                    />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Brand Philosophy */}
        <section id="house" className="border-t border-border bg-background">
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
                Every Savana garment begins at the mill. We partner directly
                with family-run weavers across Italy and Portugal to source
                heavyweight cottons, brushed alpaca, and double-faced wool built
                to soften with years of wear.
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

        {/* Private List / Newsletter */}
        <section
          id="newsletter"
          className="border-t border-border bg-secondary/45"
        >
          <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-16 text-center sm:px-10 sm:py-24">
            <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
              Private List
            </p>
            <h2 className="mt-3 font-heading text-2xl font-medium tracking-tight text-foreground sm:text-4xl">
              First access to new releases
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
              Receive seasonal lookbooks, archive invitations, and notes from
              the studio. No noise.
            </p>

            <form
              onSubmit={(e) => e.preventDefault()}
              className="mt-8 flex w-full max-w-md flex-col gap-3 sm:flex-row sm:gap-2.5"
            >
              <Input
                type="email"
                placeholder="Email address"
                aria-label="Email address"
                className="bg-background px-4"
              />
              <Button
                type="submit"
                className="w-full shrink-0 px-6 text-xs font-medium tracking-widest uppercase transition-colors duration-300 sm:w-auto"
              >
                Subscribe
              </Button>
            </form>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Home;
