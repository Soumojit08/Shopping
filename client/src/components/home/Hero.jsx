import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { IconArrowRight, IconArrowUpRight } from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Skeleton } from "@/components/ui/skeleton";
import overcoat from "../../assets/overcoat.jpg";
import overcoat1 from "../../assets/overcoat1.jpg";
import overcoat2 from "../../assets/overcoat2.jpg";

const heroSlides = [
  { src: overcoat, alt: "Double-Faced Wool Overcoat — Look 01", label: "Look 01" },
  { src: overcoat1, alt: "Tailored Wool Overcoat — Look 02", label: "Look 02" },
  { src: overcoat2, alt: "Structured Winter Overcoat — Look 03", label: "Look 03" },
];

const Hero = () => {
  const [carouselApi, setCarouselApi] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [loadedMap, setLoadedMap] = useState({});

  useEffect(() => {
    if (!carouselApi) return;

    const handleSelect = () => {
      setActiveIndex(carouselApi.selectedScrollSnap());
    };

    handleSelect();
    carouselApi.on("select", handleSelect);
    return () => {
      carouselApi.off("select", handleSelect);
    };
  }, [carouselApi]);

  useEffect(() => {
    if (!carouselApi || paused) return;

    const timer = setInterval(() => {
      carouselApi.scrollNext();
    }, 4500);

    return () => clearInterval(timer);
  }, [carouselApi, paused]);

  const markLoaded = (index) => {
    setLoadedMap((prev) => ({ ...prev, [index]: true }));
  };

  const activeSlide = heroSlides[activeIndex] || heroSlides[0];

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
              to="/shop?category=Jacket"
              className="transition-colors duration-300 ease-out hover:text-foreground"
            >
              01 / Jackets
            </Link>
            <Link
              to="/shop?category=Top"
              className="transition-colors duration-300 ease-out hover:text-foreground"
            >
              02 / Tops
            </Link>
            <Link
              to="/shop?category=Jeans"
              className="transition-colors duration-300 ease-out hover:text-foreground"
            >
              03 / Jeans
            </Link>
          </div>
        </div>

        {/* Right editorial overcoat campaign carousel */}
        <div
          className="group relative min-h-96 overflow-hidden bg-secondary sm:min-h-128 lg:col-span-6 lg:min-h-0 xl:col-span-7"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <Carousel
            setApi={setCarouselApi}
            opts={{ loop: true }}
            className="absolute inset-0 h-full w-full [&>[data-slot=carousel-content]]:h-full"
          >
            <CarouselContent className="ml-0 h-full">
              {heroSlides.map((slide, index) => {
                const isLoaded = Boolean(loadedMap[index]);
                return (
                  <CarouselItem
                    key={slide.label}
                    className="relative h-full min-h-96 pl-0 sm:min-h-128 lg:min-h-full"
                  >
                    {!isLoaded && (
                      <Skeleton className="absolute inset-0 h-full w-full rounded-none" />
                    )}
                    <img
                      src={slide.src}
                      alt={slide.alt}
                      onLoad={() => markLoaded(index)}
                      className={`h-full w-full object-cover object-top brightness-105 contrast-110 saturate-105 transition-all duration-700 ease-out group-hover:scale-105 ${
                        isLoaded ? "opacity-100" : "opacity-0"
                      }`}
                    />
                  </CarouselItem>
                );
              })}
            </CarouselContent>

            {/* Inside-frame prev / next controls */}
            <CarouselPrevious
              variant="secondary"
              className="left-4 z-20 border border-border bg-background/85 text-foreground backdrop-blur-sm transition-all duration-300 hover:bg-background md:opacity-0 md:group-hover:opacity-100"
            />
            <CarouselNext
              variant="secondary"
              className="right-4 z-20 border border-border bg-background/85 text-foreground backdrop-blur-sm transition-all duration-300 hover:bg-background md:opacity-0 md:group-hover:opacity-100"
            />
          </Carousel>

          {/* Subtle top & bottom gradient scrims for legible labels */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-28 bg-linear-to-b from-background/70 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-32 bg-linear-to-t from-background/75 to-transparent" />

          <div className="pointer-events-none relative z-10 flex flex-wrap items-center justify-between gap-2 p-6 text-xs font-medium tracking-widest text-foreground uppercase sm:p-8 lg:p-10">
            <span className="tabular-nums">
              {activeSlide.label} — 0{heroSlides.length}
            </span>
            <span>Copenhagen Studio</span>
          </div>

          <div className="absolute inset-x-0 bottom-0 z-20 flex flex-wrap items-center justify-between gap-3 p-6 sm:p-8 lg:p-10">
            {/* Slide indicators */}
            <div className="flex items-center gap-2">
              {heroSlides.map((slide, index) => {
                const isActive = index === activeIndex;
                return (
                  <button
                    key={slide.label}
                    type="button"
                    aria-label={`Show ${slide.label}`}
                    onClick={() => carouselApi?.scrollTo(index)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      isActive
                        ? "w-6 bg-foreground"
                        : "w-1.5 bg-foreground/40 hover:bg-foreground/70"
                    }`}
                  />
                );
              })}
            </div>

            <Link
              to="/shop?sort=popular"
              className="group/pill inline-flex items-center gap-2 rounded-3xl border border-border bg-background/90 px-4 py-2 text-xs font-medium tracking-wider text-foreground backdrop-blur-sm transition-colors duration-300 hover:bg-background"
            >
              <span className="tabular-nums">From ₹1699</span>
              <span className="text-border">|</span>
              <span className="uppercase">Explore edit</span>
              <IconArrowRight
                stroke={1.5}
                className="size-3.5 transition-transform duration-300 group-hover/pill:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
