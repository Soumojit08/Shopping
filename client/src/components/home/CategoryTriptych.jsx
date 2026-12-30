import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { IconArrowRight } from "@tabler/icons-react";
import { Skeleton } from "@/components/ui/skeleton";
import api from "@/lib/axios";
import { normalizeImageUrl } from "@/lib/format";

const CuratedCategoryCard = ({ cat }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const imageUrl = normalizeImageUrl(cat.featuredItem?.img);

  return (
    <Link
      to={`/shop?category=${encodeURIComponent(cat.slug)}`}
      className="group relative flex min-h-96 flex-col justify-between overflow-hidden rounded-3xl border border-border bg-secondary p-6 transition-all duration-300 ease-out hover:-translate-y-0.5 sm:min-h-128 sm:p-8"
    >
      {imageUrl && !imageError && (
        <>
          {!imageLoaded && (
            <Skeleton className="absolute inset-0 h-full w-full rounded-none" />
          )}
          <img
            src={imageUrl}
            alt={cat.featuredItem?.name || cat.title}
            loading="lazy"
            onLoad={() => setImageLoaded(true)}
            onError={() => {
              setImageError(true);
              setImageLoaded(true);
            }}
            className={`absolute inset-0 h-full w-full object-cover object-top contrast-105 transition-all duration-700 ease-out group-hover:scale-105 ${
              imageLoaded ? "opacity-100" : "opacity-0"
            }`}
          />
        </>
      )}

      {/* Editorial scrims for crisp readable typography */}
      <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-black/45 via-black/15 to-black/75" />

      <div className="relative z-10 flex items-center justify-between text-xs font-medium tracking-widest text-white/90 uppercase">
        <span>{cat.index}</span>
        <span className="tabular-nums">
          {Number(cat.count).toLocaleString("en-IN")} Pieces
        </span>
      </div>

      <div className="relative z-10 mt-10 text-white sm:mt-0">
        {cat.featuredItem?.brand && (
          <p className="mb-2 text-xs font-medium tracking-widest text-white/75 uppercase">
            Top pick · {cat.featuredItem.brand}
          </p>
        )}
        <h3 className="font-heading text-3xl font-medium tracking-tight sm:text-4xl">
          {cat.title}
        </h3>
        <p className="mt-2.5 max-w-xs text-sm leading-relaxed text-white/80">
          {cat.subtitle}
        </p>
        <div className="mt-6 inline-flex items-center gap-2 text-xs font-medium tracking-widest uppercase">
          <span>Explore</span>
          <IconArrowRight
            stroke={1.5}
            className="size-3.5 transition-transform duration-300 ease-out group-hover:translate-x-1"
          />
        </div>
      </div>
    </Link>
  );
};

const CategoryTriptych = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadCurated = async () => {
      try {
        const response = await api.get("/curated-categories");
        if (!active) return;
        setItems(response.data?.data || []);
      } catch (err) {
        console.error("Failed to fetch curated categories:", err);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadCurated();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section
      id="categories"
      className="mx-auto max-w-7xl scroll-mt-20 px-4 pb-16 sm:px-10 sm:pb-24 lg:px-12 lg:pb-28"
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

      {loading ? (
        <div className="grid gap-4 md:grid-cols-3 md:gap-5">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton
              key={idx}
              className="min-h-96 w-full rounded-3xl sm:min-h-128"
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-3 md:gap-5">
          {items.map((cat) => (
            <CuratedCategoryCard key={cat.slug} cat={cat} />
          ))}
        </div>
      )}
    </section>
  );
};

export default CategoryTriptych;
