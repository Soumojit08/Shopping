import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  IconArrowUpRight,
  IconCheck,
  IconHeart,
  IconHeartFilled,
  IconLoader2,
  IconPlus,
  IconStarFilled,
} from "@tabler/icons-react";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/context/cart-context";
import { useWishlist } from "@/context/wishlist-context";
import {
  formatCount,
  formatPrice,
  formatRating,
  normalizeImageUrl,
} from "@/lib/format";

const ProductCard = ({ product }) => {
  const { addToCart, mutatingId } = useCart();
  const {
    isWishlisted,
    toggleWishlist,
    mutatingId: wishlistMutatingId,
  } = useWishlist();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!justAdded) return;
    const timer = setTimeout(() => setJustAdded(false), 1600);
    return () => clearTimeout(timer);
  }, [justAdded]);

  const wishlisted = isWishlisted(product?.pId);
  const isTogglingWishlist = wishlistMutatingId === `wish:${product?.pId}`;

  const imageUrl = normalizeImageUrl(product?.img);
  const rating = formatRating(product?.avgRating);
  const reviewCount = formatCount(product?.ratingCount, true);
  const priceLabel = formatPrice(product?.price);
  const detailPath = `/product/${product?.pId}`;
  const isAdding = mutatingId === `add:${product?.pId}`;

  const handleQuickAdd = async () => {
    const result = await addToCart({
      productId: product?.pId,
      size: "M",
      quantity: 1,
    });
    if (result?.ok) {
      setJustAdded(true);
    }
  };

  return (
    <article className="group flex flex-col">
      <AspectRatio
        ratio={3 / 4}
        className="overflow-hidden rounded-2xl border border-border/70 bg-muted"
      >
        <Link to={detailPath} className="relative block h-full w-full">
          {imageUrl && !imageError ? (
            <>
              {!imageLoaded && (
                <Skeleton className="absolute inset-0 h-full w-full rounded-none" />
              )}
              <img
                src={imageUrl}
                alt={product?.name || "Spitty garment"}
                loading="lazy"
                onLoad={() => setImageLoaded(true)}
                onError={() => {
                  setImageError(true);
                  setImageLoaded(true);
                }}
                className={`h-full w-full object-cover object-top transition-all duration-500 ease-out group-hover:scale-105 ${
                  imageLoaded ? "opacity-100" : "opacity-0"
                }`}
              />
            </>
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-secondary p-4 text-center">
              <span className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
                {product?.brand || "SPITTY"}
              </span>
            </div>
          )}
        </Link>

        {/* Top overlay: Rating & Wishlist */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-2.5 sm:p-3">
          {rating ? (
            <Badge
              variant="secondary"
              className="gap-1 bg-background/85 text-xs font-medium text-foreground backdrop-blur-sm tabular-nums"
            >
              <IconStarFilled className="size-3 text-foreground" />
              {rating}
            </Badge>
          ) : (
            <span />
          )}

          <Button
            type="button"
            variant="secondary"
            size="icon-sm"
            disabled={isTogglingWishlist}
            aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
            onClick={() => toggleWishlist(product?.pId)}
            className="pointer-events-auto rounded-full bg-background/85 text-foreground backdrop-blur-sm transition-colors duration-200 hover:bg-background"
          >
            {isTogglingWishlist ? (
              <IconLoader2 stroke={1.6} className="animate-spin" />
            ) : wishlisted ? (
              <IconHeartFilled className="text-foreground" />
            ) : (
              <IconHeart stroke={1.5} />
            )}
          </Button>
        </div>

        {/* Bottom overlay: Quick add */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-end p-2.5 sm:p-3">
          <Button
            type="button"
            size="sm"
            variant={justAdded ? "default" : "secondary"}
            disabled={isAdding}
            onClick={handleQuickAdd}
            className="pointer-events-auto rounded-full border border-border bg-background/90 text-xs font-medium tracking-wider text-foreground uppercase backdrop-blur-sm transition-all duration-300 hover:bg-primary hover:text-primary-foreground sm:translate-y-1 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
          >
            {isAdding ? (
              <IconLoader2
                stroke={1.6}
                data-icon="inline-start"
                className="animate-spin"
              />
            ) : justAdded ? (
              <IconCheck stroke={1.8} data-icon="inline-start" />
            ) : (
              <IconPlus stroke={1.6} data-icon="inline-start" />
            )}
            <span className="hidden sm:inline">
              {justAdded ? "Added" : "Quick add"}
            </span>
            <span className="sm:hidden">{justAdded ? "Added" : "Add"}</span>
          </Button>
        </div>
      </AspectRatio>

      <div className="mt-3 flex flex-1 flex-col gap-1 px-0.5 sm:mt-4">
        <div className="flex items-baseline justify-between gap-2">
          <p className="truncate text-xs font-medium tracking-widest text-muted-foreground uppercase">
            {product?.brand || "SPITTY"}
          </p>
          {priceLabel && (
            <span className="shrink-0 text-sm font-medium tabular-nums text-foreground">
              {priceLabel}
            </span>
          )}
        </div>

        <Link
          to={detailPath}
          className="line-clamp-2 text-sm leading-snug text-foreground transition-colors duration-200 hover:text-muted-foreground"
        >
          {product?.name}
        </Link>

        <div className="mt-auto flex items-center justify-between gap-2 pt-1 text-xs text-muted-foreground">
          <span className="truncate">{product?.colour || "Multi"}</span>
          {reviewCount && (
            <span className="shrink-0 tabular-nums">{reviewCount} ratings</span>
          )}
        </div>

        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          render={<Link to={detailPath} />}
          className="mt-2.5 w-full text-xs font-medium tracking-widest uppercase transition-colors duration-300 hover:bg-primary hover:text-primary-foreground"
        >
          View details
          <IconArrowUpRight stroke={1.5} data-icon="inline-end" />
        </Button>
      </div>
    </article>
  );
};

export default ProductCard;
