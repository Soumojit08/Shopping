import { useState } from "react";
import {
  IconCheck,
  IconRotate,
  IconSearch,
  IconSparkles,
  IconStarFilled,
  IconTag,
  IconX,
} from "@tabler/icons-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { Slider } from "@/components/ui/slider";

const ratingOptions = [
  { label: "4.5 & above", value: "4.5" },
  { label: "4.0 & above", value: "4" },
  { label: "3.5 & above", value: "3.5" },
];

const formatCurrency = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

const SidebarSearchForm = ({ initialValue, onSearch, onClear }) => {
  const [value, setValue] = useState(initialValue);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(value.trim());
  };

  const handleClear = () => {
    setValue("");
    onClear();
  };

  return (
    <form onSubmit={handleSubmit} className="relative">
      <IconSearch
        stroke={1.5}
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search garments or brands"
        aria-label="Search garments or brands"
        className="bg-background pr-9 pl-9"
      />
      {value && (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute top-1/2 right-1.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
        >
          <IconX stroke={1.6} />
        </Button>
      )}
    </form>
  );
};

const PriceRangeControl = ({ bounds, currentMin, currentMax, onApply }) => {
  const minBound = bounds.min || 0;
  const maxBound = bounds.max > minBound ? bounds.max : minBound + 1000;

  const initialLow = currentMin ? Number(currentMin) : minBound;
  const initialHigh = currentMax ? Number(currentMax) : maxBound;
  const [range, setRange] = useState([initialLow, initialHigh]);

  const handleApply = () => {
    const [low, high] = range;
    onApply({
      minPrice: low > minBound ? low : "",
      maxPrice: high < maxBound ? high : "",
    });
  };

  return (
    <div className="space-y-4 pt-1">
      <Slider
        min={minBound}
        max={maxBound}
        step={100}
        value={range}
        onValueChange={(nextValue) => {
          if (Array.isArray(nextValue) && nextValue.length === 2) {
            setRange(nextValue);
          }
        }}
      />
      <div className="flex items-center justify-between text-xs font-medium tabular-nums text-foreground">
        <span>{formatCurrency(range[0])}</span>
        <span className="text-muted-foreground">—</span>
        <span>{formatCurrency(range[1])}</span>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleApply}
        className="w-full text-xs font-medium tracking-widest uppercase"
      >
        Apply range
      </Button>
    </div>
  );
};

const ShopSidebar = ({
  filters,
  activeFilters,
  activeFilterCount,
  onUpdateParams,
  onClearAll,
}) => {
  const { isMobile, setOpenMobile } = useSidebar();
  const [showAllBrands, setShowAllBrands] = useState(false);

  const visibleBrands = showAllBrands
    ? filters.brands
    : filters.brands.slice(0, 7);

  const closeOnMobile = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  const applyUpdate = (updates) => {
    onUpdateParams({ ...updates, page: 1 });
    closeOnMobile();
  };

  const priceKey = `${filters.priceRange.min}:${filters.priceRange.max}:${activeFilters.minPrice}:${activeFilters.maxPrice}`;

  return (
    <Sidebar collapsible="offcanvas" className="border-r border-sidebar-border">
      <SidebarHeader className="gap-3 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-heading text-sm font-semibold tracking-widest text-sidebar-foreground uppercase">
              Filters
            </span>
            {activeFilterCount > 0 && (
              <Badge className="tabular-nums">{activeFilterCount}</Badge>
            )}
          </div>

          <SidebarTrigger aria-label="Toggle filters sidebar" />
        </div>

        <SidebarSearchForm
          key={activeFilters.search}
          initialValue={activeFilters.search}
          onSearch={(term) => applyUpdate({ search: term })}
          onClear={() => applyUpdate({ search: "" })}
        />
      </SidebarHeader>

      <SidebarSeparator />

      <SidebarContent className="gap-2 p-2">
        {/* Curated quick views */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-medium tracking-widest uppercase">
            Quick edits
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={activeFilterCount === 0}
                  onClick={() => {
                    onClearAll();
                    closeOnMobile();
                  }}
                >
                  <IconSparkles stroke={1.5} />
                  <span>All pieces</span>
                  <SidebarMenuBadge className="tabular-nums">
                    {filters.totalProducts}
                  </SidebarMenuBadge>
                </SidebarMenuButton>
              </SidebarMenuItem>

              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={
                    activeFilters.maxPrice === "2000" && !activeFilters.minPrice
                  }
                  onClick={() =>
                    applyUpdate({ minPrice: "", maxPrice: "2000" })
                  }
                >
                  <IconTag stroke={1.5} />
                  <span>Under ₹2,000</span>
                </SidebarMenuButton>
              </SidebarMenuItem>

              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={activeFilters.minRating === "4.5"}
                  onClick={() =>
                    applyUpdate({
                      minRating: activeFilters.minRating === "4.5" ? "" : "4.5",
                    })
                  }
                >
                  <IconStarFilled className="size-3.5" />
                  <span>Top rated 4.5+</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        {/* Collapsible filter accordion */}
        <div className="px-2 py-1">
          <Accordion
            multiple
            defaultValue={["price", "brands", "colours", "rating"]}
            className="border-sidebar-border bg-background/60"
          >
            <AccordionItem value="price">
              <AccordionTrigger className="text-xs font-medium tracking-widest uppercase hover:no-underline">
                Price range
              </AccordionTrigger>
              <AccordionContent>
                <PriceRangeControl
                  key={priceKey}
                  bounds={filters.priceRange}
                  currentMin={activeFilters.minPrice}
                  currentMax={activeFilters.maxPrice}
                  onApply={applyUpdate}
                />
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="brands">
              <AccordionTrigger className="text-xs font-medium tracking-widest uppercase hover:no-underline">
                Brands
              </AccordionTrigger>
              <AccordionContent>
                <div className="flex flex-col gap-1">
                  {visibleBrands.map((brand) => {
                    const isActive =
                      activeFilters.brand.toLowerCase() ===
                      brand.label.toLowerCase();
                    return (
                      <button
                        key={brand.label}
                        type="button"
                        onClick={() =>
                          applyUpdate({ brand: isActive ? "" : brand.label })
                        }
                        className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-sm transition-colors duration-200 ${
                          isActive
                            ? "bg-primary text-primary-foreground"
                            : "text-foreground hover:bg-muted"
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          {isActive && (
                            <IconCheck stroke={2} className="size-3.5 shrink-0" />
                          )}
                          <span className="truncate">{brand.label}</span>
                        </span>
                        <span
                          className={`shrink-0 text-xs tabular-nums ${
                            isActive
                              ? "text-primary-foreground/80"
                              : "text-muted-foreground"
                          }`}
                        >
                          {brand.count}
                        </span>
                      </button>
                    );
                  })}

                  {filters.brands.length > 7 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowAllBrands((prev) => !prev)}
                      className="mt-1 justify-start text-xs font-medium tracking-wider text-muted-foreground uppercase"
                    >
                      {showAllBrands
                        ? "Show less"
                        : `Show ${filters.brands.length - 7} more`}
                    </Button>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="colours">
              <AccordionTrigger className="text-xs font-medium tracking-widest uppercase hover:no-underline">
                Colour
              </AccordionTrigger>
              <AccordionContent>
                <div className="flex flex-wrap gap-1.5">
                  {filters.colours.map((colour) => {
                    const isActive =
                      activeFilters.colour.toLowerCase() ===
                      colour.label.toLowerCase();
                    return (
                      <Button
                        key={colour.label}
                        type="button"
                        size="xs"
                        variant={isActive ? "default" : "outline"}
                        onClick={() =>
                          applyUpdate({
                            colour: isActive ? "" : colour.label,
                          })
                        }
                        className="text-xs font-normal"
                      >
                        {colour.label}
                      </Button>
                    );
                  })}
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="rating">
              <AccordionTrigger className="text-xs font-medium tracking-widest uppercase hover:no-underline">
                Customer rating
              </AccordionTrigger>
              <AccordionContent>
                <div className="flex flex-col gap-1">
                  {ratingOptions.map((option) => {
                    const isActive = activeFilters.minRating === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() =>
                          applyUpdate({
                            minRating: isActive ? "" : option.value,
                          })
                        }
                        className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-sm transition-colors duration-200 ${
                          isActive
                            ? "bg-primary text-primary-foreground"
                            : "text-foreground hover:bg-muted"
                        }`}
                      >
                        <IconStarFilled className="size-3.5 shrink-0" />
                        <span>{option.label}</span>
                      </button>
                    );
                  })}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-4">
        {activeFilterCount > 0 ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              onClearAll();
              closeOnMobile();
            }}
            className="w-full text-xs font-medium tracking-widest uppercase"
          >
            <IconRotate stroke={1.5} data-icon="inline-start" />
            Reset all filters
          </Button>
        ) : (
          <p className="text-center text-xs tracking-wider text-muted-foreground uppercase tabular-nums">
            {filters.totalProducts.toLocaleString("en-IN")} curated pieces
          </p>
        )}
      </SidebarFooter>
    </Sidebar>
  );
};

export default ShopSidebar;
