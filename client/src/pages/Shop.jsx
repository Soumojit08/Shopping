import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { IconRotate } from "@tabler/icons-react";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import ProductCard from "@/components/store/ProductCard";
import ShopSidebar from "@/components/store/ShopSidebar";
import ShopHeader from "@/components/store/ShopHeader";
import ShopToolbar from "@/components/store/ShopToolbar";
import ActiveFilterChips from "@/components/store/ActiveFilterChips";
import ProductGridSkeleton from "@/components/store/ProductGridSkeleton";
import ShopPagination from "@/components/store/ShopPagination";
import { Button } from "@/components/ui/button";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import api from "@/lib/axios";
import { formatPrice } from "@/lib/format";

const ITEMS_PER_PAGE = 50;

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
    const lowLabel = formatPrice(minPrice || filters.priceRange.min);
    const highLabel = formatPrice(maxPrice || filters.priceRange.max);
    activeChips.push({ key: "price", label: `${lowLabel} — ${highLabel}` });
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
    if (sort && sort !== "default") next.set("sort", sort);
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
          <ShopHeader
            heading={heading}
            loading={loading}
            total={pagination.total}
            perPage={ITEMS_PER_PAGE}
            page={pagination.page}
            totalPages={pagination.totalPages}
          />

          <ShopToolbar
            activeFilterCount={activeChips.length}
            loading={loading}
            error={error}
            startIndex={startIndex}
            endIndex={endIndex}
            total={pagination.total}
            denseGrid={denseGrid}
            onDensityChange={setDenseGrid}
            sort={sort}
            onSortChange={(nextSort) =>
              updateParams({ sort: nextSort, page: 1 })
            }
          />

          <ActiveFilterChips
            chips={activeChips}
            onRemove={handleRemoveChip}
            onClearAll={handleClearAll}
          />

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

                <ShopPagination
                  page={pagination.page}
                  totalPages={pagination.totalPages}
                  total={pagination.total}
                  startIndex={startIndex}
                  endIndex={endIndex}
                  onPageChange={handlePageChange}
                />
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
