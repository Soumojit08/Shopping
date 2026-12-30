import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { IconArrowUpRight } from "@tabler/icons-react";
import ProductCard from "@/components/store/ProductCard";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import api from "@/lib/axios";

const FeaturedSkeleton = () => (
  <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-12 lg:grid-cols-4">
    {Array.from({ length: 4 }).map((_, index) => (
      <div key={index} className="flex flex-col gap-3">
        <AspectRatio ratio={3 / 4}>
          <Skeleton className="h-full w-full rounded-2xl" />
        </AspectRatio>
        <div className="space-y-2 px-0.5">
          <div className="flex justify-between gap-3">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-3 w-12" />
          </div>
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-8 w-full rounded-4xl" />
        </div>
      </div>
    ))}
  </div>
);

const NewArrivals = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    const loadFeatured = async () => {
      try {
        const response = await api.get("/featured-products");
        if (!active) return;
        setItems(response.data?.data || []);
        setError(false);
      } catch (err) {
        if (!active) return;
        console.error("Failed to fetch featured products:", err);
        setError(true);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadFeatured();
    return () => {
      active = false;
    };
  }, [retryCount]);

  return (
    <section
      id="new-in"
      className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-10 sm:py-24 lg:px-12 lg:py-28"
    >
      <div className="mb-10 flex flex-col justify-between gap-4 sm:mb-12 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
            Featured Edit
          </p>
          <h2 className="mt-3 font-heading text-2xl font-medium tracking-tight text-foreground sm:text-4xl">
            Top picks by category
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

      {loading ? (
        <FeaturedSkeleton />
      ) : error ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-secondary/30 py-16 text-center">
          <p className="text-sm text-muted-foreground">
            Could not load featured pieces right now.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setLoading(true);
              setRetryCount((prev) => prev + 1);
            }}
            className="mt-4 text-xs font-medium tracking-widest uppercase"
          >
            Try again
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-12 lg:grid-cols-4">
          {items.map((product) => (
            <ProductCard key={product.pId} product={product} />
          ))}
        </div>
      )}
    </section>
  );
};

export default NewArrivals;
