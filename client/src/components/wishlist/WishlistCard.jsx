import { useState } from "react";
import { Link } from "react-router-dom";
import {
  IconArrowUpRight,
  IconCheck,
  IconLoader2,
  IconShoppingBag,
  IconStarFilled,
  IconX,
} from "@tabler/icons-react";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/context/cart-context";
import { useWishlist } from "@/context/wishlist-context";
import { formatPrice, formatRating, normalizeImageUrl } from "@/lib/format";

const SIZES = ["XS", "S", "M", "L", "XL"];

const WishlistCard = ({ item }) => {
  const { addToCart, mutatingId: cartMutatingId } = useCart();
  const { removeFromWishlist, mutatingId: wishMutatingId } = useWishlist();

  const [selectedSize, setSelectedSize] = useState("M");
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [moved, setMoved] = useState(false);

  const productId = item.productId ?? item.pId;
  const detailPath = `/product/${productId}`;
  const imageUrl = normalizeImageUrl(item.img);
  const priceLabel = formatPrice(item.price);
  const rating = formatRating(item.avgRating);

  const isRemoving = wishMutatingId === `wish:${productId}`;
  const isMoving = cartMutatingId === `add:${productId}`;

  const handleMoveToBag = async () => {
    const result = await addToCart({
      productId,
      size: selectedSize,
      quantity: 1,
    });
    if (result?.ok) {
      setMoved(true);
      await removeFromWishlist(productId);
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
                alt={item.name || "Savana garment"}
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
                {item.brand || "SAVANA"}
              </span>
            </div>
          )}
        </Link>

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
            disabled={isRemoving}
            aria-label={`Remove ${item.name} from wishlist`}
            onClick={() => removeFromWishlist(productId)}
            className="pointer-events-auto rounded-full bg-background/85 text-foreground backdrop-blur-sm transition-colors duration-200 hover:bg-background"
          >
            {isRemoving ? (
              <IconLoader2 stroke={1.6} className="animate-spin" />
            ) : (
              <IconX stroke={1.6} />
            )}
          </Button>
        </div>
      </AspectRatio>

      <div className="mt-3 flex flex-1 flex-col gap-1.5 px-0.5 sm:mt-4">
        <div className="flex items-baseline justify-between gap-2">
          <p className="truncate text-xs font-medium tracking-widest text-muted-foreground uppercase">
            {item.brand || "SAVANA"}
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
          {item.name}
        </Link>

        {item.colour && (
          <p className="text-xs text-muted-foreground">{item.colour}</p>
        )}

        {/* Size picker */}
        <div className="mt-2 flex flex-wrap gap-1">
          {SIZES.map((size) => (
            <Button
              key={size}
              type="button"
              size="xs"
              variant={selectedSize === size ? "default" : "outline"}
              onClick={() => setSelectedSize(size)}
              className="px-2 text-xs font-medium"
            >
              {size}
            </Button>
          ))}
        </div>

        <div className="mt-auto flex flex-col gap-2 pt-3">
          <Button
            type="button"
            size="sm"
            disabled={isMoving || isRemoving || moved}
            onClick={handleMoveToBag}
            className="w-full text-xs font-medium tracking-widest uppercase"
          >
            {isMoving ? (
              <>
                <IconLoader2
                  stroke={1.6}
                  data-icon="inline-start"
                  className="animate-spin"
                />
                Moving
              </>
            ) : moved ? (
              <>
                <IconCheck stroke={1.8} data-icon="inline-start" />
                Moved to bag
              </>
            ) : (
              <>
                <IconShoppingBag stroke={1.5} data-icon="inline-start" />
                Move to bag
              </>
            )}
          </Button>

          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link to={detailPath} />}
            className="w-full text-xs font-medium tracking-widest uppercase"
          >
            View details
            <IconArrowUpRight stroke={1.5} data-icon="inline-end" />
          </Button>
        </div>
      </div>
    </article>
  );
};

export default WishlistCard;
