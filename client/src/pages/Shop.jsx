import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  IconChevronLeft,
  IconChevronRight,
  IconColumns3,
  IconLayoutGrid,
  IconRotate,
  IconX,
} from "@tabler/icons-react";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import ProductCard from "@/components/store/ProductCard";
import ShopSidebar from "@/components/store/ShopSidebar";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import api from "@/lib/axios";

const ITEMS_PER_PAGE = 50;

const sortOptions = [
  { value: "default", label: "Featured" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating_desc", label: "Top Rated" },
];

const getPageNumbers = (current, total) => {
  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }
  const pages = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push("ellipsis-start");
  for (let i = start; i <= end; i += 1) pages.push(i);
  if (end < total - 1) pages.push("ellipsis-end");
  pages.push(total);
  return pages;
};

const ProductGridSkeleton = ({ dense }) => (
  <div
    className={`grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-12 ${
      dense ? "md:grid-cols-3 lg:grid-cols-4" : "md:grid-cols-2 lg:grid-cols-3"
    }`}
  >
    {Array.from({ length: dense ? 12 : 9 }).map((_, index) => (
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
        </div>
      </div>
    ))}
  </div>
);

const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Math.max(1, Number.parseInt(searchParams.get("page"), 10) || 1);
  const search = searchParams.get("search") || "";
  const brand = searchParams.get("brand") || "";
  const colour = searchParams.get("colour") || "";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const minRating = searchParams.get("minRating") || "";
  const sort = searchParams.get("sort") || "default";

  const [denseGrid, setDenseGrid] = useState(true);
  const [retryCount, setRetryCount] = useState(0);
  const [filters, setFilters] = useState({
    brands: [],
    colours: [],
    priceRange: { min: 0, max: 10000 },
    totalProducts: 0,
  });

  const requestKey = [
    page,
    search,
    brand,
    colour,
    minPrice,
    maxPrice,
    minRating,
    sort,
    retryCount,
  ].join("|");

  const [state, setState] = useState({
    key: "",
    products: [],
    pagination: {
      page: 1,
      limit: ITEMS_PER_PAGE,
      total: 0,
      totalPages: 1,
    },
    error: "",
  });

  useEffect(() => {
    let active = true;
    const loadFilters = async () => {
      try {
        const response = await api.get("/product-filters");
        if (!active || !response.data?.data) return;
        setFilters(response.data.data);
      } catch (err) {
        console.error("Failed to fetch product filters:", err);
      }
    };
    loadFilters();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const currentKey = requestKey;

    const loadProducts = async () => {
      try {
        const params = { page, limit: ITEMS_PER_PAGE };
        if (search) params.search = search;
        if (brand) params.brand = brand;
        if (colour) params.colour = colour;
        if (minPrice) params.minPrice = minPrice;
        if (maxPrice) params.maxPrice = maxPrice;
        if (minRating) params.minRating = minRating;
        if (sort && sort !== "default") params.sort = sort;

        const response = await api.get("/get-products", { params });
        if (!active) return;

        setState({
          key: currentKey,
          products: response.data?.data || [],
          pagination: response.data?.pagination || {
            page,
            limit: ITEMS_PER_PAGE,
            total: 0,
            totalPages: 1,
          },
          error: "",
        });
      } catch (err) {
        if (!active) return;
        console.error("Failed to fetch products:", err);
        setState({
          key: currentKey,
          products: [],
          pagination: {
            page,
            limit: ITEMS_PER_PAGE,
            total: 0,
            totalPages: 1,
          },
          error: "Could not load products right now. Please try again.",
        });
      }
    };

    loadProducts();
    return () => {
      active = false;
    };
  }, [
    requestKey,
    page,
    search,
    brand,
    colour,
    minPrice,
    maxPrice,
    minRating,
    sort,
  ]);

  const loading = state.key !== requestKey;
  const { products, pagination, error } = state;

  const activeFilters = { search, brand, colour, minPrice, maxPrice, minRating };

  const activeChips = [];
  if (search) activeChips.push({ key: "search", label: `"${search}"` });
  if (brand) activeChips.push({ key: "brand", label: brand });
  if (colour) activeChips.push({ key: "colour", label: colour });
  if (minPrice || maxPrice) {
    const lowLabel = minPrice
      ? `₹${Number(minPrice).toLocaleString("en-IN")}`
      : `₹${filters.priceRange.min.toLocaleString("en-IN")}`;
    const highLabel = maxPrice
      ? `₹${Number(maxPrice).toLocaleString("en-IN")}`
      : `₹${filters.priceRange.max.toLocaleString("en-IN")}`;
    activeChips.push({
      key: "price",
      label: `${lowLabel} — ${highLabel}`,
    });
  }
  if (minRating) {
    activeChips.push({ key: "minRating", label: `${minRating}+ rated` });
  }

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "") {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });
    setSearchParams(next);
  };

  const handleClearAll = () => {
    const next = new URLSearchParams();
    if (sort && sort !== "default") {
      next.set("sort", sort);
    }
    setSearchParams(next);
  };

  const handleRemoveChip = (chipKey) => {
    if (chipKey === "price") {
      updateParams({ minPrice: "", maxPrice: "", page: 1 });
    } else {
      updateParams({ [chipKey]: "", page: 1 });
    }
  };

  const handlePageChange = (nextPage) => {
    updateParams({ page: nextPage });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const startIndex =
    pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const endIndex = Math.min(
    pagination.page * pagination.limit,
    pagination.total,
  );

  const heading = brand
    ? brand
    : colour
      ? `${colour} edit`
      : search
        ? `Search: "${search}"`
        : "The Archive";

  const activeSortLabel =
    sortOptions.find((option) => option.value === sort)?.label || "Featured";

  const pageNumbers = getPageNumbers(pagination.page, pagination.totalPages);

  return (
    <SidebarProvider defaultOpen={true}>
      <ShopSidebar
        filters={filters}
        activeFilters={activeFilters}
        activeFilterCount={activeChips.length}
        onUpdateParams={updateParams}
        onClearAll={handleClearAll}
      />

      <SidebarInset className="min-w-0 bg-background text-foreground">
        <Navbar />

        <main className="flex-1">
          {/* Editorial archive header */}
          <section className="bg-secondary/35">
            <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-8 sm:py-14 lg:flex-row lg:items-end lg:justify-between lg:px-10">
              <div>
                <div className="flex items-center gap-3">
                  <Badge
                    variant="outline"
                    className="bg-background text-xs font-medium tracking-widest uppercase"
                  >
                    AW 26
                  </Badge>
                  <span className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
                    Ready-to-Wear Catalogue
                  </span>
                </div>
                <h1 className="mt-4 font-heading text-4xl leading-none font-medium tracking-tighter text-foreground sm:text-5xl">
                  {heading}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-6 text-xs tracking-widest text-muted-foreground uppercase">
                <div>
                  <p className="font-heading text-2xl font-medium tracking-tight text-foreground tabular-nums">
                    {loading ? "—" : pagination.total.toLocaleString("en-IN")}
                  </p>
                  <p className="mt-0.5">Pieces</p>
                </div>
                <div className="h-8 w-px bg-border" />
                <div>
                  <p className="font-heading text-2xl font-medium tracking-tight text-foreground tabular-nums">
                    {ITEMS_PER_PAGE}
                  </p>
                  <p className="mt-0.5">Per page</p>
                </div>
                <div className="h-8 w-px bg-border" />
                <div>
                  <p className="font-heading text-2xl font-medium tracking-tight text-foreground tabular-nums">
                    {loading ? "—" : `${pagination.page}/${Math.max(1, pagination.totalPages)}`}
                  </p>
                  <p className="mt-0.5">Page</p>
                </div>
              </div>
            </div>
          </section>

          {/* Sticky shop toolbar */}
          <div className="sticky top-16 z-30 border-y border-border bg-background/90 backdrop-blur-md">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8 lg:px-10">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 rounded-3xl border border-border bg-secondary/50 pr-3 pl-1">
                  <SidebarTrigger />
                  <span className="text-xs font-medium tracking-widest text-foreground uppercase">
                    Filters
                  </span>
                  {activeChips.length > 0 && (
                    <Badge className="ml-1 tabular-nums">
                      {activeChips.length}
                    </Badge>
                  )}
                </div>

                {!loading && !error && (
                  <span className="hidden text-xs tracking-wider text-muted-foreground tabular-nums sm:inline">
                    Showing {startIndex}–{endIndex} of{" "}
                    {pagination.total.toLocaleString("en-IN")}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {/* Density switcher */}
                <div className="hidden items-center gap-1 rounded-3xl border border-border p-1 md:flex">
                  <Button
                    type="button"
                    size="icon-xs"
                    variant={denseGrid ? "ghost" : "secondary"}
                    aria-label="Three column editorial view"
                    onClick={() => setDenseGrid(false)}
                  >
                    <IconColumns3 stroke={1.5} />
                  </Button>
                  <Button
                    type="button"
                    size="icon-xs"
                    variant={denseGrid ? "secondary" : "ghost"}
                    aria-label="Four column grid view"
                    onClick={() => setDenseGrid(true)}
                  >
                    <IconLayoutGrid stroke={1.5} />
                  </Button>
                </div>

                {/* Sort select */}
                <Select
                  value={sort}
                  onValueChange={(nextSort) => {
                    if (nextSort) {
                      updateParams({ sort: nextSort, page: 1 });
                    }
                  }}
                >
                  <SelectTrigger size="sm" className="w-44 bg-secondary/50">
                    <SelectValue>{activeSortLabel}</SelectValue>
                  </SelectTrigger>
                  <SelectContent align="end">
                    {sortOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Active filter chips */}
          {activeChips.length > 0 && (
            <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 pt-6 sm:px-8 lg:px-10">
              {activeChips.map((chip) => (
                <Badge
                  key={chip.key}
                  variant="secondary"
                  className="gap-1.5 py-1 pr-1.5 pl-3 text-xs font-medium"
                >
                  <span>{chip.label}</span>
                  <button
                    type="button"
                    aria-label={`Remove filter ${chip.label}`}
                    onClick={() => handleRemoveChip(chip.key)}
                    className="rounded-full p-0.5 text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
                  >
                    <IconX stroke={1.8} className="size-3" />
                  </button>
                </Badge>
              ))}
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={handleClearAll}
                className="text-xs font-medium tracking-wider text-muted-foreground uppercase hover:text-foreground"
              >
                Clear all
              </Button>
            </div>
          )}

          {/* Product grid */}
          <section className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12 lg:px-10">
            {loading ? (
              <ProductGridSkeleton dense={denseGrid} />
            ) : error ? (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-secondary/30 py-20 text-center">
                <p className="text-sm text-muted-foreground">{error}</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setRetryCount((prev) => prev + 1)}
                  className="mt-4 text-xs font-medium tracking-widest uppercase"
                >
                  Try again
                </Button>
              </div>
            ) : products.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-secondary/30 py-20 text-center">
                <p className="font-heading text-xl font-medium text-foreground">
                  No matching pieces
                </p>
                <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                  Try widening your price range or clearing a selected brand or
                  colour filter.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClearAll}
                  className="mt-6 text-xs font-medium tracking-widest uppercase"
                >
                  <IconRotate stroke={1.5} data-icon="inline-start" />
                  Reset filters
                </Button>
              </div>
            ) : (
              <>
                <div
                  className={`grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-12 ${
                    denseGrid
                      ? "md:grid-cols-3 lg:grid-cols-4"
                      : "md:grid-cols-2 lg:grid-cols-3"
                  }`}
                >
                  {products.map((product) => (
                    <ProductCard key={product.pId} product={product} />
                  ))}
                </div>

                {pagination.totalPages > 1 && (
                  <nav
                    aria-label="Pagination"
                    className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 sm:flex-row"
                  >
                    <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase tabular-nums">
                      Showing {startIndex}–{endIndex} of{" "}
                      {pagination.total.toLocaleString("en-IN")}
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={pagination.page <= 1}
                        onClick={() => handlePageChange(pagination.page - 1)}
                        className="text-xs font-medium tracking-widest uppercase"
                      >
                        <IconChevronLeft stroke={1.6} data-icon="inline-start" />
                        Prev
                      </Button>

                      {pageNumbers.map((item) =>
                        typeof item === "string" ? (
                          <span
                            key={item}
                            className="px-2 text-xs text-muted-foreground"
                          >
                            ...
                          </span>
                        ) : (
                          <Button
                            key={item}
                            size="icon-sm"
                            variant={
                              item === pagination.page ? "default" : "ghost"
                            }
                            onClick={() => handlePageChange(item)}
                            className="text-xs tabular-nums"
                          >
                            {item}
                          </Button>
                        ),
                      )}

                      <Button
                        variant="outline"
                        size="sm"
                        disabled={pagination.page >= pagination.totalPages}
                        onClick={() => handlePageChange(pagination.page + 1)}
                        className="text-xs font-medium tracking-widest uppercase"
                      >
                        Next
                        <IconChevronRight stroke={1.6} data-icon="inline-end" />
                      </Button>
                    </div>
                  </nav>
                )}
              </>
            )}
          </section>
        </main>

        <Footer />
      </SidebarInset>
    </SidebarProvider>
  );
};

export default Shop;
