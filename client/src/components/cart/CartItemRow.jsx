import { useState } from "react";
import { Link } from "react-router-dom";
import { IconMinus, IconPlus, IconTrash } from "@tabler/icons-react";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice, normalizeImageUrl } from "@/lib/format";

const CartItemRow = ({ item, busy, onUpdateQuantity, onRemove }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const imageUrl = normalizeImageUrl(item.img);
  const detailPath = `/product/${item.productId}`;

  return (
    <article className="flex gap-4 py-6 sm:gap-6">
      <Link to={detailPath} className="w-24 shrink-0 sm:w-28">
        <AspectRatio
          ratio={3 / 4}
          className="overflow-hidden rounded-2xl border border-border/70 bg-muted"
        >
          {imageUrl && !imageError ? (
            <>
              {!imageLoaded && (
                <Skeleton className="absolute inset-0 h-full w-full rounded-none" />
              )}
              <img
                src={imageUrl}
                alt={item.name}
                loading="lazy"
                onLoad={() => setImageLoaded(true)}
                onError={() => {
                  setImageError(true);
                  setImageLoaded(true);
                }}
                className={`h-full w-full object-cover object-top transition-all duration-300 hover:scale-105 ${
                  imageLoaded ? "opacity-100" : "opacity-0"
                }`}
              />
            </>
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-secondary p-2 text-center">
              <span className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
                {item.brand || "SPITTY"}
              </span>
            </div>
          )}
        </AspectRatio>
      </Link>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start sm:gap-4">
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
              {item.brand || "SPITTY"}
            </p>
            <Link
              to={detailPath}
              className="line-clamp-2 text-sm font-medium text-foreground transition-colors hover:text-muted-foreground sm:text-base"
            >
              {item.name}
            </Link>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Badge variant="outline" className="text-xs tracking-wider uppercase">
                Size {item.size}
              </Badge>
              {item.colour && (
                <span className="text-xs text-muted-foreground">
                  {item.colour}
                </span>
              )}
            </div>
          </div>

          <div className="shrink-0 text-left sm:text-right">
            <p className="font-heading text-base font-medium tabular-nums text-foreground">
              {formatPrice(item.lineTotal)}
            </p>
            {item.quantity > 1 && (
              <p className="text-xs tabular-nums text-muted-foreground">
                {formatPrice(item.unitPrice)} each
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center rounded-3xl border border-border bg-secondary/40 p-1">
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              disabled={busy || item.quantity <= 1}
              aria-label="Decrease quantity"
              onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
            >
              <IconMinus stroke={1.6} />
            </Button>
            <span className="min-w-8 text-center text-xs font-medium tabular-nums">
              {item.quantity}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              disabled={busy || item.quantity >= 20}
              aria-label="Increase quantity"
              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
            >
              <IconPlus stroke={1.6} />
            </Button>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={busy}
            onClick={() => onRemove(item.id)}
            className="text-xs font-medium tracking-wider text-muted-foreground uppercase hover:text-destructive"
          >
            <IconTrash stroke={1.5} data-icon="inline-start" />
            Remove
          </Button>
        </div>
      </div>
    </article>
  );
};

export default CartItemRow;
