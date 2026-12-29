import { Link } from "react-router-dom";
import { IconArrowRight, IconArrowUpRight } from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const Hero = () => {
  return (
    <section className="border-b border-border bg-background">
      <div className="mx-auto grid max-w-7xl lg:min-h-160 lg:grid-cols-12">
        {/* Left editorial copy column */}
        <div className="flex flex-col justify-between px-4 py-12 sm:px-10 sm:py-20 lg:col-span-6 lg:border-r lg:border-border lg:px-12 lg:py-16 xl:col-span-5 xl:px-14">
          <div className="flex items-center gap-3">
            <Badge
              variant="outline"
              className="text-xs font-medium tracking-widest uppercase"
            >
              AW 26
            </Badge>
            <span className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
              Collection 04
            </span>
          </div>

          <div className="my-10 sm:my-14 lg:my-0">
            <h1 className="font-heading text-4xl leading-none font-medium tracking-tighter text-balance text-foreground sm:text-6xl xl:text-7xl">
              Dressed in
              <br />
              quiet form.
            </h1>

            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted-foreground sm:mt-7 sm:text-base">
              Architectural outerwear, brushed alpaca knitwear, and relaxed
              tailoring cut in enduring, unhurried proportions.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <Button
                size="lg"
                nativeButton={false}
                render={<Link to="/shop" />}
                className="w-full px-6 text-xs font-medium tracking-widest uppercase transition-colors duration-300 sm:w-auto"
              >
                Shop collection
                <IconArrowRight stroke={1.5} data-icon="inline-end" />
              </Button>
              <Button
                variant="ghost"
                size="lg"
                nativeButton={false}
                render={<Link to="/#categories" />}
                className="w-full px-3 text-xs font-medium tracking-widest text-muted-foreground uppercase transition-colors duration-300 hover:bg-transparent hover:text-foreground sm:w-auto"
              >
                View lookbook
                <IconArrowUpRight stroke={1.5} data-icon="inline-end" />
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border pt-6 text-xs font-medium tracking-widest text-muted-foreground uppercase">
            <Link
              to="/shop?category=outerwear"
              className="transition-colors duration-300 ease-out hover:text-foreground"
            >
              01 / Outerwear
            </Link>
            <Link
              to="/shop?category=knitwear"
              className="transition-colors duration-300 ease-out hover:text-foreground"
            >
              02 / Knitwear
            </Link>
            <Link
              to="/shop?category=tailoring"
              className="transition-colors duration-300 ease-out hover:text-foreground"
            >
              03 / Tailoring
            </Link>
          </div>
        </div>

        {/* Right editorial lookbook frame */}
        <div className="relative flex min-h-80 flex-col justify-between overflow-hidden bg-secondary p-4 sm:min-h-128 sm:p-10 lg:col-span-6 lg:min-h-0 lg:p-12 xl:col-span-7">
          {/* Subtle architectural hairline frame */}
          <div className="pointer-events-none absolute inset-4 rounded-2xl border border-border/70 sm:inset-10 sm:rounded-3xl lg:inset-12" />

          {/* Oversized tonal edition numeral */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 select-none font-heading text-8xl leading-none font-medium tracking-tighter text-foreground/5 sm:text-9xl"
          >
            04
          </div>

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 p-3 text-xs font-medium tracking-widest text-muted-foreground uppercase sm:p-6">
            <span>Look 01 — 24</span>
            <span>Copenhagen Studio</span>
          </div>

          {/* Center minimal silhouette note */}
          <div className="relative z-10 mx-auto max-w-xs px-4 py-8 text-center sm:py-0">
            <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
              Featured Silhouette
            </p>
            <p className="mt-3 font-heading text-xl font-medium tracking-tight text-foreground sm:text-3xl">
              Double-Faced Wool Overcoat
            </p>
            <p className="mt-2 text-xs tracking-wide text-muted-foreground">
              100% Virgin Wool · Hand-finished seams
            </p>
          </div>

          {/* Bottom floating garment index card */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 p-3 sm:items-end sm:gap-4 sm:p-6">
            <div className="flex items-center gap-2">
              <span className="size-3 rounded-full bg-primary ring-1 ring-border ring-offset-2 ring-offset-secondary" />
              <span className="size-3 rounded-full bg-muted-foreground/60" />
              <span className="size-3 rounded-full bg-background ring-1 ring-border" />
              <span className="ml-1 text-xs font-medium tracking-widest text-muted-foreground uppercase">
                3 tones
              </span>
            </div>

            <Link
              to="/shop?filter=new-in"
              className="group inline-flex items-center gap-2 rounded-3xl border border-border bg-background/90 px-4 py-2 text-xs font-medium tracking-wider text-foreground backdrop-blur-sm transition-colors duration-300 hover:bg-background"
            >
              <span className="tabular-nums">$420</span>
              <span className="text-border">|</span>
              <span className="uppercase">Shop piece</span>
              <IconArrowRight
                stroke={1.5}
                className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
