import { useState } from "react";
import { Link } from "react-router-dom";
import { IconArrowLeft, IconStarFilled } from "@tabler/icons-react";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatRating, normalizeImageUrl } from "@/lib/format";

const ProductGallery = ({ product }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const imageUrl = normalizeImageUrl(product?.img);
  const rating = formatRating(product?.avgRating);

  return (
    <div className="lg:col-span-7">
      <AspectRatio
        ratio={3 / 4}
        className="overflow-hidden rounded-3xl border border-border/70 bg-muted"
      >
        {imageUrl && !imageError ? (
          <>
            {!imageLoaded && (
              <Skeleton className="absolute inset-0 h-full w-full rounded-none" />
            )}
            <img
              src={imageUrl}
              alt={product?.name || "Spitty garment"}
              onLoad={() => setImageLoaded(true)}
              onError={() => {
                setImageError(true);
                setImageLoaded(true);
              }}
              className={`h-full w-full object-cover object-top transition-opacity duration-500 ${
                imageLoaded ? "opacity-100" : "opacity-0"
              }`}
            />
          </>
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-secondary p-8 text-center">
            <span className="font-heading text-lg font-medium tracking-widest text-muted-foreground uppercase">
              {product?.brand || "SPITTY"}
            </span>
          </div>
        )}

        {rating && (
          <div className="absolute top-4 left-4">
            <Badge
              variant="secondary"
              className="gap-1 bg-background/85 text-xs font-medium text-foreground backdrop-blur-sm tabular-nums"
            >
              <IconStarFilled className="size-3 text-foreground" />
              {rating}
            </Badge>
          </div>
        )}
      </AspectRatio>

      <div className="mt-4">
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false}
          render={<Link to="/shop" />}
          className="px-2 text-xs font-medium tracking-widest text-muted-foreground uppercase hover:text-foreground"
        >
          <IconArrowLeft stroke={1.5} data-icon="inline-start" />
          Back to catalogue
        </Button>
      </div>
    </div>
  );
};

export default ProductGallery;
