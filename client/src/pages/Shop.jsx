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

const splitParam = (value) =>
  value
    ? value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    : [];

const buildFilterQueryParams = (filters) => {
  const params = {};
  if (filters.search) params.search = filters.search;
  if (filters.categories.length > 0) {
    params.category = filters.categories.join(",");
  }
  if (filters.brands.length > 0) params.brand = filters.brands.join(",");
  if (filters.colours.length > 0) params.colour = filters.colours.join(",");
  if (filters.minPrice) params.minPrice = filters.minPrice;
  if (filters.maxPrice) params.maxPrice = filters.maxPrice;
  if (filters.minRating) params.minRating = filters.minRating;
  return params;
};

const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Math.max(1, Number.parseInt(searchParams.get("page"), 10) || 1);
  const search = searchParams.get("search") || "";
  const categoryParam = searchParams.get("category") || "";
  const brandParam = searchParams.get("brand") || "";
  const colourParam = searchParams.get("colour") || "";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const minRating = searchParams.get("minRating") || "";
  const sort = searchParams.get("sort") || "default";

  const selectedCategories = splitParam(categoryParam);
  const selectedBrands = splitParam(brandParam);
  const selectedColours = splitParam(colourParam);

  const [denseGrid, setDenseGrid] = useState(true);
  const [retryCount, setRetryCount] = useState(0);
  const [filtersState, setFiltersState] = useState({
    key: "",
    data: {
      categories: [],
      brands: [],
      colours: [],
      priceRange: { min: 0, max: 10000 },
      ratings: [],
      sortOptions: [],
      quickFilters: [],
      totalProducts: 0,
    },
  });

  const filterKey = [
    search,
    categoryParam,
    brandParam,
    colourParam,
    minPrice,
    maxPrice,
    minRating,
  ].join("|");

  const requestKey = `${page}|${filterKey}|${sort}|${retryCount}`;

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

  // Fetch dynamic faceted filter options from the backend API
  useEffect(() => {
    let active = true;
    const currentFilterKey = filterKey;

    const loadFilters = async () => {
      try {
        const params = buildFilterQueryParams({
          search,
          categories: splitParam(categoryParam),
          brands: splitParam(brandParam),
          colours: splitParam(colourParam),
          minPrice,
          maxPrice,
          minRating,
        });
        const response = await api.get("/product-filters", { params });
        if (!active || !response.data?.data) return;
        setFiltersState({ key: currentFilterKey, data: response.data.data });
      } catch (err) {
        console.error("Failed to fetch product filters:", err);
        if (!active) return;
        setFiltersState((prev) => ({ ...prev, key: currentFilterKey }));
      }
    };

    loadFilters();
    return () => {
      active = false;
    };
  }, [
    filterKey,
    search,
    categoryParam,
    brandParam,
    colourParam,
    minPrice,
    maxPrice,
    minRating,
  ]);

  // Fetch products strictly from the backend API
  useEffect(() => {
    let active = true;
    const currentKey = requestKey;

    const loadProducts = async () => {
      try {
        const params = {
          page,
          limit: ITEMS_PER_PAGE,
          ...buildFilterQueryParams({
            search,
            categories: splitParam(categoryParam),
            brands: splitParam(brandParam),
            colours: splitParam(colourParam),
            minPrice,
            maxPrice,
            minRating,
          }),
        };
        if (sort && sort !== "default") {
          params.sort = sort;
        }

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
    categoryParam,
    brandParam,
    colourParam,
    minPrice,
    maxPrice,
    minRating,
    sort,
  ]);

  const loading = state.key !== requestKey;
  const filtersLoading = filtersState.key === "";
  const filters = filtersState.data;
  const { products, pagination, error } = state;

  const activeFilters = {
    search,
    categories: selectedCategories,
    brands: selectedBrands,
    colours: selectedColours,
    minPrice,
    maxPrice,
    minRating,
  };

  const activeChips = [];
  if (search) activeChips.push({ key: "search", label: `"${search}"` });
  selectedCategories.forEach((value) =>
    activeChips.push({ key: `category:${value}`, param: "category", value, label: value }),
  );
  selectedBrands.forEach((value) =>
    activeChips.push({ key: `brand:${value}`, param: "brand", value, label: value }),
  );
  selectedColours.forEach((value) =>
    activeChips.push({ key: `colour:${value}`, param: "colour", value, label: value }),
  );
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

  const toggleMultiParam = (paramKey, value) => {
    const current = splitParam(searchParams.get(paramKey));
    const lower = value.toLowerCase();
    const exists = current.some((item) => item.toLowerCase() === lower);
    const updated = exists
      ? current.filter((item) => item.toLowerCase() !== lower)
      : [...current, value];
    updateParams({ [paramKey]: updated.join(","), page: 1 });
  };

  const handleClearAll = () => {
    const next = new URLSearchParams();
    if (sort && sort !== "default") next.set("sort", sort);
    setSearchParams(next);
  };

  const handleRemoveChip = (chipKey) => {
    const chip = activeChips.find((item) => item.key === chipKey);
    if (!chip) return;
    if (chip.param) {
      toggleMultiParam(chip.param, chip.value);
    } else if (chip.key === "price") {
      updateParams({ minPrice: "", maxPrice: "", page: 1 });
    } else {
      updateParams({ [chip.key]: "", page: 1 });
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

  const heading =
    selectedCategories.length === 1
      ? selectedCategories[0]
      : selectedBrands.length === 1
        ? selectedBrands[0]
        : selectedColours.length === 1
          ? `${selectedColours[0]} edit`
          : search
            ? `Search: "${search}"`
            : "The Archive";

  return (
    <SidebarProvider defaultOpen={true}>
      <ShopSidebar
        filters={filters}
        filtersLoading={filtersLoading}
        activeFilters={activeFilters}
        activeFilterCount={activeChips.length}
        onUpdateParams={updateParams}
        onToggleMultiParam={toggleMultiParam}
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
            sortOptions={filters.sortOptions}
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
                  Try widening your price range or clearing a selected filter.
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
