import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  IconArrowLeft,
  IconCheck,
  IconHeart,
  IconMinus,
  IconPlus,
  IconRotate,
  IconShieldCheck,
  IconShoppingBag,
  IconStarFilled,
  IconTruck,
} from "@tabler/icons-react";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import ProductCard from "@/components/store/ProductCard";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import api from "@/lib/axios";

const SIZES = ["XS", "S", "M", "L", "XL"];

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
  return Math.round(num).toLocaleString("en-IN");
};

const normalizeImageUrl = (url) => {
  if (!url || typeof url !== "string") return "";
  return url.replace(/^http:\/\//i, "https://");
};

const decodeEntities = (text) =>
  text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");

const parseDescription = (raw) => {
  if (!raw || typeof raw !== "string") return { paragraphs: [], bullets: [] };

  const bulletMatches = [...raw.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)];
  const bullets = bulletMatches
    .map((match) =>
      decodeEntities(match[1].replace(/<[^>]+>/g, " "))
        .replace(/\s+/g, " ")
        .trim(),
    )
    .filter((item) => item && item.toUpperCase() !== "NA");

  const withoutLists = raw.replace(/<ul[^>]*>[\s\S]*?<\/ul>/gi, "\n");
  const normalized = withoutLists
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<\/div>/gi, "\n")
    .replace(/<b[^>]*>[\s\S]*?<\/b>/gi, "\n")
    .replace(/<[^>]+>/g, " ");

  const paragraphs = decodeEntities(normalized)
    .split(/\n+/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(
      (line) =>
        line.length > 1 &&
        line.toUpperCase() !== "NA" &&
        !bullets.includes(line),
    );

  return { paragraphs, bullets };
};

const parseAttributes = (raw) => {
  if (!raw || typeof raw !== "string") return [];
  const entries = [];
  const regex = /'([^']+)'\s*:\s*'([^']*)'/g;
  let match = regex.exec(raw);
  while (match !== null) {
    const label = match[1].trim();
    const value = match[2].trim();
    if (
      label &&
      value &&
      value.toUpperCase() !== "NA" &&
      value.toLowerCase() !== "none"
    ) {
      entries.push({ label, value });
    }
    match = regex.exec(raw);
  }
  return entries;
};

const ProductDetailsSkeleton = () => (
  <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12 lg:px-10">
    <Skeleton className="mb-8 h-4 w-64" />
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
      <div className="lg:col-span-7">
        <AspectRatio ratio={3 / 4}>
          <Skeleton className="h-full w-full rounded-3xl" />
        </AspectRatio>
      </div>
      <div className="space-y-6 lg:col-span-5">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-8 w-32" />
        <Separator />
        <div className="flex gap-2">
          {SIZES.map((size) => (
            <Skeleton key={size} className="h-10 w-12 rounded-3xl" />
          ))}
        </div>
        <Skeleton className="h-10 w-full rounded-3xl" />
        <Skeleton className="h-40 w-full rounded-2xl" />
      </div>
    </div>
  </div>
);

const ProductDetails = () => {
  const { id } = useParams();
  const [selectedSize, setSelectedSize] = useState("M");
  const [quantity, setQuantity] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);
  const [addedToBag, setAddedToBag] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const requestKey = `${id}:${retryCount}`;
  const [state, setState] = useState({
    key: "",
    product: null,
    related: [],
    error: "",
  });

  useEffect(() => {
    let active = true;
    const currentKey = requestKey;

    const loadProduct = async () => {
      try {
        const response = await api.get(`/products/${id}`);
        if (!active) return;

        setState({
          key: currentKey,
          product: response.data?.data || null,
          related: response.data?.related || [],
          error: "",
        });
      } catch (err) {
        if (!active) return;
        console.error("Failed to fetch product details:", err);
        const message =
          err.response?.status === 404
            ? "This piece is no longer available."
            : "Could not load product details. Please try again.";
        setState({
          key: currentKey,
          product: null,
          related: [],
          error: message,
        });
      }
    };

    loadProduct();
    return () => {
      active = false;
    };
  }, [id, requestKey]);

  useEffect(() => {
    if (!addedToBag) return;
    const timer = setTimeout(() => setAddedToBag(false), 2000);
    return () => clearTimeout(timer);
  }, [addedToBag]);

  const loading = state.key !== requestKey;
  const { product, related, error } = state;

  const imageUrl = normalizeImageUrl(product?.img);
  const priceLabel = formatPrice(product?.price);
  const rating = formatRating(product?.avgRating);
  const reviewCount = formatCount(product?.ratingCount);
  const { paragraphs, bullets } = parseDescription(product?.description);
  const attributes = parseAttributes(product?.pAttributes);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1">
        {loading ? (
          <ProductDetailsSkeleton />
        ) : error || !product ? (
          <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center sm:px-8">
            <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
              Savana Archive
            </p>
            <h1 className="mt-3 font-heading text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
              {error || "Product not found"}
            </h1>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button
                variant="outline"
                size="lg"
                onClick={() => setRetryCount((prev) => prev + 1)}
                className="text-xs font-medium tracking-widest uppercase"
              >
                Try again
              </Button>
              <Button
                size="lg"
                nativeButton={false}
                render={<Link to="/shop" />}
                className="text-xs font-medium tracking-widest uppercase"
              >
                <IconArrowLeft stroke={1.5} data-icon="inline-start" />
                Back to shop
              </Button>
            </div>
          </div>
        ) : (
          <>
            <section className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-10 lg:px-10">
              {/* Breadcrumb */}
              <Breadcrumb className="mb-6 sm:mb-8">
                <BreadcrumbList className="text-xs tracking-wider uppercase">
                  <BreadcrumbItem>
                    <BreadcrumbLink render={<Link to="/" />}>
                      Home
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink render={<Link to="/shop" />}>
                      Shop
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  {product.brand && (
                    <>
                      <BreadcrumbSeparator />
                      <BreadcrumbItem>
                        <BreadcrumbLink
                          render={
                            <Link
                              to={`/shop?brand=${encodeURIComponent(product.brand)}`}
                            />
                          }
                        >
                          {product.brand}
                        </BreadcrumbLink>
                      </BreadcrumbItem>
                    </>
                  )}
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage className="max-w-xs truncate normal-case">
                      {product.name}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>

              {/* Main 12-column editorial layout */}
              <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
                {/* Left: Garment gallery */}
                <div className="lg:col-span-7">
                  <AspectRatio
                    ratio={3 / 4}
                    className="overflow-hidden rounded-3xl border border-border/70 bg-muted"
                  >
                    {imageUrl && !imageError ? (
                      <img
                        src={imageUrl}
                        alt={product.name || "Savana garment"}
                        onError={() => setImageError(true)}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-secondary p-8 text-center">
                        <span className="font-heading text-lg font-medium tracking-widest text-muted-foreground uppercase">
                          {product.brand || "SAVANA"}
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

                {/* Right: Sticky product details */}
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
                      {product.brand || "SAVANA"}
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
                          <span className="tabular-nums">
                            ({reviewCount} ratings)
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <Separator className="my-6" />

                  {/* Colour */}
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
                      <span className="text-xs text-muted-foreground underline underline-offset-4">
                        Size guide
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {SIZES.map((size) => {
                        const isSelected = selectedSize === size;
                        return (
                          <Button
                            key={size}
                            type="button"
                            variant={isSelected ? "default" : "outline"}
                            size="default"
                            onClick={() => setSelectedSize(size)}
                            className="min-w-12 text-xs font-medium tracking-widest uppercase transition-colors duration-200"
                          >
                            {size}
                          </Button>
                        );
                      })}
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
                        onClick={() =>
                          setQuantity((prev) => Math.max(1, prev - 1))
                        }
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
                        onClick={() => setQuantity((prev) => prev + 1)}
                      >
                        <IconPlus stroke={1.6} />
                      </Button>
                    </div>

                    <div className="flex flex-1 items-center gap-2">
                      <Button
                        type="button"
                        size="lg"
                        onClick={() => setAddedToBag(true)}
                        className="flex-1 text-xs font-medium tracking-widest uppercase transition-colors duration-300"
                      >
                        {addedToBag ? (
                          <>
                            <IconCheck stroke={1.8} data-icon="inline-start" />
                            Added to bag
                          </>
                        ) : (
                          <>
                            <IconShoppingBag
                              stroke={1.5}
                              data-icon="inline-start"
                            />
                            Add to bag
                          </>
                        )}
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        size="icon-lg"
                        aria-label={
                          wishlisted
                            ? "Remove from wishlist"
                            : "Save to wishlist"
                        }
                        onClick={() => setWishlisted((prev) => !prev)}
                      >
                        <IconHeart
                          stroke={1.5}
                          className={
                            wishlisted ? "fill-foreground text-foreground" : ""
                          }
                        />
                      </Button>
                    </div>
                  </div>

                  {/* Brand assurances */}
                  <div className="mt-8 space-y-3 rounded-2xl border border-border bg-secondary/35 p-4 text-xs text-muted-foreground">
                    <div className="flex items-center gap-3">
                      <IconTruck
                        stroke={1.5}
                        className="size-4 shrink-0 text-foreground"
                      />
                      <span>Complimentary express shipping over ₹2,000</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <IconRotate
                        stroke={1.5}
                        className="size-4 shrink-0 text-foreground"
                      />
                      <span>30-day complimentary returns & exchanges</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <IconShieldCheck
                        stroke={1.5}
                        className="size-4 shrink-0 text-foreground"
                      />
                      <span>Authentic garment, quality checked before ship</span>
                    </div>
                  </div>

                  {/* Collapsible details */}
                  <Accordion
                    multiple
                    defaultValue={["description", "specifications"]}
                    className="mt-8"
                  >
                    {(paragraphs.length > 0 || bullets.length > 0) && (
                      <AccordionItem value="description">
                        <AccordionTrigger className="text-xs font-medium tracking-widest uppercase hover:no-underline">
                          Description
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
                            {paragraphs.map((line, index) => (
                              <p key={index}>{line}</p>
                            ))}
                            {bullets.length > 0 && (
                              <ul className="list-disc space-y-1.5 pl-4">
                                {bullets.map((bullet, index) => (
                                  <li key={index}>{bullet}</li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    )}

                    {attributes.length > 0 && (
                      <AccordionItem value="specifications">
                        <AccordionTrigger className="text-xs font-medium tracking-widest uppercase hover:no-underline">
                          Specifications
                        </AccordionTrigger>
                        <AccordionContent>
                          <dl className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                            {attributes.map((attr) => (
                              <div key={attr.label}>
                                <dt className="text-xs tracking-wider text-muted-foreground uppercase">
                                  {attr.label}
                                </dt>
                                <dd className="mt-0.5 text-sm font-medium text-foreground">
                                  {attr.value}
                                </dd>
                              </div>
                            ))}
                          </dl>
                        </AccordionContent>
                      </AccordionItem>
                    )}

                    <AccordionItem value="shipping">
                      <AccordionTrigger className="text-xs font-medium tracking-widest uppercase hover:no-underline">
                        Shipping & Returns
                      </AccordionTrigger>
                      <AccordionContent>
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          Orders dispatch within 1–2 business days. Unworn
                          garments with original tags may be returned or
                          exchanged within 30 days of delivery at no extra cost.
                        </p>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </div>
              </div>
            </section>

            {/* Related products */}
            {related.length > 0 && (
              <section className="border-t border-border bg-secondary/25">
                <div className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-20 lg:px-10">
                  <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                      <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
                        Complete the look
                      </p>
                      <h2 className="mt-2 font-heading text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
                        You may also like
                      </h2>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      nativeButton={false}
                      render={<Link to="/shop" />}
                      className="w-fit text-xs font-medium tracking-widest uppercase"
                    >
                      View all pieces
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-4">
                    {related.map((item) => (
                      <ProductCard key={item.pId} product={item} />
                    ))}
                  </div>
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default ProductDetails;
