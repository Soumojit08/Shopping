import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  IconCheck,
  IconHeart,
  IconHeartFilled,
  IconLoader2,
  IconMinus,
  IconPlus,
  IconRotate,
  IconShieldCheck,
  IconShoppingBag,
  IconStarFilled,
  IconTruck,
} from "@tabler/icons-react";
import ProductInfoAccordion from "@/components/product/ProductInfoAccordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/context/cart-context";
import { useWishlist } from "@/context/wishlist-context";
import { formatCount, formatPrice, formatRating } from "@/lib/format";

const SIZES = ["XS", "S", "M", "L", "XL"];

const assurances = [
  { icon: IconTruck, text: "Complimentary express shipping over ₹2,000" },
  { icon: IconRotate, text: "30-day complimentary returns & exchanges" },
  { icon: IconShieldCheck, text: "Authentic garment, quality checked before ship" },
];

const ProductInfoPanel = ({ product }) => {
  const { addToCart, mutatingId } = useCart();
  const {
    isWishlisted,
    toggleWishlist,
    mutatingId: wishlistMutatingId,
  } = useWishlist();
  const [selectedSize, setSelectedSize] = useState("M");
  const [quantity, setQuantity] = useState(1);
  const [addedToBag, setAddedToBag] = useState(false);
  const [wishlistNotice, setWishlistNotice] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!addedToBag) return;
    const timer = setTimeout(() => setAddedToBag(false), 2500);
    return () => clearTimeout(timer);
  }, [addedToBag]);

  useEffect(() => {
    if (!wishlistNotice) return;
    const timer = setTimeout(() => setWishlistNotice(""), 2500);
    return () => clearTimeout(timer);
  }, [wishlistNotice]);

  const productId = product?.pId;
  const wishlisted = isWishlisted(productId);
  const isTogglingWishlist = wishlistMutatingId === `wish:${productId}`;
  const isAdding = mutatingId === `add:${productId}`;
  const priceLabel = formatPrice(product?.price);
  const rating = formatRating(product?.avgRating);
  const reviewCount = formatCount(product?.ratingCount);

  const handleAddToBag = async () => {
    setErrorMessage("");
    const result = await addToCart({
      productId,
      size: selectedSize,
      quantity,
    });
    if (result?.ok) {
      setAddedToBag(true);
    } else if (result?.message) {
      setErrorMessage(result.message);
    }
  };

  const handleToggleWishlist = async () => {
    setErrorMessage("");
    const result = await toggleWishlist(productId);
    if (result?.ok) {
      setWishlistNotice(result.saved ? "saved" : "removed");
    } else if (!result?.requiresAuth) {
      setErrorMessage("Could not update wishlist right now.");
    }
  };

  return (
    <div className="lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
      <div className="flex flex-wrap items-center gap-2">
        <Link
          to={
            product.brand
              ? `/shop?brand=${encodeURIComponent(product.brand)}`
              : "/shop"
          }
          className="text-xs font-medium tracking-widest text-muted-foreground uppercase transition-colors hover:text-foreground"
        >
          {product.brand || "SPITTY"}
        </Link>
        {product.products && (
          <Badge
            variant="outline"
            className="text-xs font-medium tracking-wider uppercase"
          >
            {product.products}
          </Badge>
        )}
      </div>

      <h1 className="mt-3 font-heading text-2xl leading-tight font-medium tracking-tight text-foreground sm:text-4xl">
        {product.name}
      </h1>

      <div className="mt-5 flex flex-wrap items-baseline justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <span className="font-heading text-2xl font-medium tabular-nums text-foreground sm:text-3xl">
            {priceLabel}
          </span>
          <span className="text-xs text-muted-foreground">
            Inclusive of all taxes
          </span>
        </div>

        {rating && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <IconStarFilled className="size-3.5 text-foreground" />
            <span className="font-medium text-foreground tabular-nums">
              {rating}
            </span>
            {reviewCount && (
              <span className="tabular-nums">({reviewCount} ratings)</span>
            )}
          </div>
        )}
      </div>

      <Separator className="my-6" />

      {product.colour && (
        <div className="mb-6">
          <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
            Colour
          </p>
          <p className="mt-1.5 text-sm font-medium text-foreground">
            {product.colour}
          </p>
        </div>
      )}

      {/* Size selector */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
            Select size
          </p>
          <Dialog>
            <DialogTrigger
              render={
                <button
                  type="button"
                  className="text-xs text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
                />
              }
            >
              Size guide
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="font-heading text-lg">
                  Size guide
                </DialogTitle>
                <DialogDescription>
                  Standard garment body measurements in inches.
                </DialogDescription>
              </DialogHeader>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs tracking-wider text-muted-foreground uppercase">
                      <th className="py-2 pr-3 font-medium">Size</th>
                      <th className="px-3 py-2 font-medium">Bust</th>
                      <th className="px-3 py-2 font-medium">Waist</th>
                      <th className="py-2 pl-3 font-medium">Hip</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70 tabular-nums">
                    <tr>
                      <td className="py-2.5 pr-3 font-medium">XS</td>
                      <td className="px-3 py-2.5 text-muted-foreground">32</td>
                      <td className="px-3 py-2.5 text-muted-foreground">26</td>
                      <td className="py-2.5 pl-3 text-muted-foreground">35</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-3 font-medium">S</td>
                      <td className="px-3 py-2.5 text-muted-foreground">34</td>
                      <td className="px-3 py-2.5 text-muted-foreground">28</td>
                      <td className="py-2.5 pl-3 text-muted-foreground">37</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-3 font-medium">M</td>
                      <td className="px-3 py-2.5 text-muted-foreground">36</td>
                      <td className="px-3 py-2.5 text-muted-foreground">30</td>
                      <td className="py-2.5 pl-3 text-muted-foreground">39</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-3 font-medium">L</td>
                      <td className="px-3 py-2.5 text-muted-foreground">38</td>
                      <td className="px-3 py-2.5 text-muted-foreground">32</td>
                      <td className="py-2.5 pl-3 text-muted-foreground">41</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-3 font-medium">XL</td>
                      <td className="px-3 py-2.5 text-muted-foreground">40</td>
                      <td className="px-3 py-2.5 text-muted-foreground">34</td>
                      <td className="py-2.5 pl-3 text-muted-foreground">43</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </DialogContent>
          </Dialog>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {SIZES.map((size) => (
            <Button
              key={size}
              type="button"
              variant={selectedSize === size ? "default" : "outline"}
              size="default"
              onClick={() => setSelectedSize(size)}
              className="min-w-12 text-xs font-medium tracking-widest uppercase transition-colors duration-200"
            >
              {size}
            </Button>
          ))}
        </div>
      </div>

      {/* Quantity + Actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex w-fit items-center rounded-3xl border border-border bg-secondary/40 p-1">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Decrease quantity"
            disabled={quantity <= 1}
            onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
          >
            <IconMinus stroke={1.6} />
          </Button>
          <span className="min-w-8 text-center text-sm font-medium tabular-nums">
            {quantity}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Increase quantity"
            onClick={() => setQuantity((prev) => Math.min(20, prev + 1))}
          >
            <IconPlus stroke={1.6} />
          </Button>
        </div>

        <div className="flex flex-1 items-center gap-2">
          <Button
            type="button"
            size="lg"
            disabled={isAdding}
            onClick={handleAddToBag}
            className="flex-1 text-xs font-medium tracking-widest uppercase transition-colors duration-300"
          >
            {isAdding ? (
              <>
                <IconLoader2
                  stroke={1.6}
                  data-icon="inline-start"
                  className="animate-spin"
                />
                Adding
              </>
            ) : addedToBag ? (
              <>
                <IconCheck stroke={1.8} data-icon="inline-start" />
                Added to bag
              </>
            ) : (
              <>
                <IconShoppingBag stroke={1.5} data-icon="inline-start" />
                Add to bag
              </>
            )}
          </Button>

          <Button
            type="button"
            variant={wishlisted ? "secondary" : "outline"}
            size="icon-lg"
            disabled={isTogglingWishlist}
            aria-pressed={wishlisted}
            aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
            onClick={handleToggleWishlist}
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
      </div>

      {errorMessage && (
        <p className="mt-3 text-xs text-destructive">{errorMessage}</p>
      )}

      {addedToBag && (
        <div className="mt-3 flex items-center justify-between rounded-2xl border border-border bg-secondary/45 px-4 py-2.5 text-xs">
          <span className="text-foreground">
            Saved size {selectedSize} to your bag.
          </span>
          <Link
            to="/cart"
            className="font-medium tracking-widest text-foreground uppercase underline underline-offset-4"
          >
            View bag
          </Link>
        </div>
      )}

      {wishlistNotice && (
        <div className="mt-3 flex items-center justify-between rounded-2xl border border-border bg-secondary/45 px-4 py-2.5 text-xs">
          <span className="text-foreground">
            {wishlistNotice === "saved"
              ? "Saved to your wishlist."
              : "Removed from your wishlist."}
          </span>
          <Link
            to="/wishlist"
            className="font-medium tracking-widest text-foreground uppercase underline underline-offset-4"
          >
            View wishlist
          </Link>
        </div>
      )}

      {/* Brand assurances */}
      <div className="mt-8 space-y-3 rounded-2xl border border-border bg-secondary/35 p-4 text-xs text-muted-foreground">
        {assurances.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.text} className="flex items-center gap-3">
              <Icon stroke={1.5} className="size-4 shrink-0 text-foreground" />
              <span>{item.text}</span>
            </div>
          );
        })}
      </div>

      <ProductInfoAccordion
        description={product.description}
        attributesRaw={product.pAttributes}
      />
    </div>
  );
};

export default ProductInfoPanel;
