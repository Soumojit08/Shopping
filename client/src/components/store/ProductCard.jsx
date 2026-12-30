import { useState } from "react";
import { Link } from "react-router-dom";
import {
  IconArrowUpRight,
  IconHeart,
  IconPlus,
  IconStarFilled,
} from "@tabler/icons-react";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const formatPrice = (price) => {
  const num = Number(price);
  if (!Number.isFinite(num)) return "";
  return `₹${num.toLocaleString("en-IN")}`;
};

const formatRating = (avgRating) => {
  const num = Number(avgRating);
  if (!Number.isFinite(num) || num <= 0) return null;
  return num.toFixed(1);
};

const formatCount = (count) => {
  const num = Number(count);
  if (!Number.isFinite(num) || num <= 0) return null;
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}k`;
  }
  return num.toLocaleString("en-IN");
};

const normalizeImageUrl = (url) => {
  if (!url || typeof url !== "string") return "";
  return url.replace(/^http:\/\//i, "https://");
};

const ProductCard = ({ product }) => {
  const [imageError, setImageError] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);

  const imageUrl = normalizeImageUrl(product?.img);
  const rating = formatRating(product?.avgRating);
  const reviewCount = formatCount(product?.ratingCount);
  const priceLabel = formatPrice(product?.price);
  const detailPath = `/product/${product?.pId}`;

  return (
    <article className="group flex flex-col">
      <AspectRatio
        ratio={3 / 4}
        className="overflow-hidden rounded-2xl border border-border/70 bg-muted"
      >
        <Link to={detailPath} className="block h-full w-full">
          {imageUrl && !imageError ? (
            <img
              src={imageUrl}
              alt={product?.name || "Savana garment"}
              loading="lazy"
              onError={() => setImageError(true)}
              className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-secondary p-4 text-center">
              <span className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
                {product?.brand || "SAVANA"}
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
            aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
            onClick={() => setWishlisted((prev) => !prev)}
            className="pointer-events-auto rounded-full bg-background/85 text-foreground backdrop-blur-sm transition-colors duration-200 hover:bg-background"
          >
            <IconHeart
              stroke={1.5}
              className={wishlisted ? "fill-foreground text-foreground" : ""}
            />
          </Button>
        </div>

        {/* Bottom overlay: Quick add */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-end p-2.5 sm:p-3">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            className="pointer-events-auto rounded-full border border-border bg-background/90 text-xs font-medium tracking-wider text-foreground uppercase backdrop-blur-sm transition-all duration-300 hover:bg-primary hover:text-primary-foreground sm:translate-y-1 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
          >
            <IconPlus stroke={1.6} data-icon="inline-start" />
            <span className="hidden sm:inline">Quick add</span>
            <span className="sm:hidden">Add</span>
          </Button>
        </div>
      </AspectRatio>

      <div className="mt-3 flex flex-1 flex-col gap-1 px-0.5 sm:mt-4">
        <div className="flex items-baseline justify-between gap-2">
          <p className="truncate text-xs font-medium tracking-widest text-muted-foreground uppercase">
            {product?.brand || "SAVANA"}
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
