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
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/format";

const quickFilterIcons = {
  all: IconSparkles,
  under_2000: IconTag,
  top_rated: IconStarFilled,
};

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
        <span>{formatPrice(range[0])}</span>
        <span className="text-muted-foreground">—</span>
        <span>{formatPrice(range[1])}</span>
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

const FacetList = ({ items, selectedValues, onToggle, limit = 7 }) => {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? items : items.slice(0, limit);
  const selectedLower = new Set(selectedValues.map((v) => v.toLowerCase()));

  return (
    <div className="flex flex-col gap-1">
      {visible.map((item) => {
        const isActive = selectedLower.has(item.label.toLowerCase());
        return (
          <button
            key={item.label}
            type="button"
            onClick={() => onToggle(item.label)}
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
              <span className="truncate">{item.label}</span>
            </span>
            <span
              className={`shrink-0 text-xs tabular-nums ${
                isActive ? "text-primary-foreground/80" : "text-muted-foreground"
              }`}
            >
              {item.count}
            </span>
          </button>
        );
      })}

      {items.length > limit && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setExpanded((prev) => !prev)}
          className="mt-1 justify-start text-xs font-medium tracking-wider text-muted-foreground uppercase"
        >
          {expanded ? "Show less" : `Show ${items.length - limit} more`}
        </Button>
      )}
    </div>
  );
};

const isQuickFilterActive = (quickFilter, activeFilters, activeFilterCount) => {
  if (quickFilter.key === "all") return activeFilterCount === 0;
  return Object.entries(quickFilter.params).every(([key, value]) => {
    const current = activeFilters[key] || "";
    return String(current) === String(value);
  });
};

const SidebarSkeleton = () => (
  <div className="space-y-4 p-3">
    <div className="space-y-2">
      <Skeleton className="h-3 w-20" />
      <Skeleton className="h-8 w-full rounded-xl" />
      <Skeleton className="h-8 w-full rounded-xl" />
      <Skeleton className="h-8 w-full rounded-xl" />
    </div>
    <div className="space-y-3 rounded-2xl border border-sidebar-border p-4">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-7 w-full rounded-xl" />
      <Skeleton className="h-7 w-5/6 rounded-xl" />
      <Skeleton className="h-7 w-4/5 rounded-xl" />
      <Skeleton className="h-7 w-full rounded-xl" />
    </div>
    <div className="space-y-3 rounded-2xl border border-sidebar-border p-4">
      <Skeleton className="h-4 w-20" />
      <Skeleton className="h-3 w-full rounded-full" />
      <div className="flex justify-between">
        <Skeleton className="h-3 w-12" />
        <Skeleton className="h-3 w-14" />
      </div>
      <Skeleton className="h-8 w-full rounded-3xl" />
    </div>
    <div className="space-y-3 rounded-2xl border border-sidebar-border p-4">
      <Skeleton className="h-4 w-16" />
      <div className="flex flex-wrap gap-1.5">
        {Array.from({ length: 6 }).map((_, idx) => (
          <Skeleton key={idx} className="h-6 w-16 rounded-3xl" />
        ))}
      </div>
    </div>
  </div>
);

const ShopSidebar = ({
  filters,
  filtersLoading,
  activeFilters,
  activeFilterCount,
  onUpdateParams,
  onToggleMultiParam,
  onClearAll,
}) => {
  const { isMobile, setOpenMobile } = useSidebar();

  const closeOnMobile = () => {
    if (isMobile) setOpenMobile(false);
  };

  const applyUpdate = (updates) => {
    onUpdateParams({ ...updates, page: 1 });
    closeOnMobile();
  };

  const applyToggle = (paramKey, value) => {
    onToggleMultiParam(paramKey, value);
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
        {filtersLoading ? (
          <SidebarSkeleton />
        ) : (
          <>
            {/* API-driven quick edits */}
        {filters.quickFilters.length > 0 && (
          <>
            <SidebarGroup>
              <SidebarGroupLabel className="text-xs font-medium tracking-widest uppercase">
                Quick edits
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {filters.quickFilters.map((item) => {
                    const Icon = quickFilterIcons[item.key] || IconSparkles;
                    const active = isQuickFilterActive(
                      item,
                      activeFilters,
                      activeFilterCount,
                    );
                    return (
                      <SidebarMenuItem key={item.key}>
                        <SidebarMenuButton
                          isActive={active}
                          onClick={() => {
                            if (item.key === "all") {
                              onClearAll();
                              closeOnMobile();
                            } else {
                              applyUpdate(item.params);
                            }
                          }}
                        >
                          <Icon stroke={1.5} className="size-3.5" />
                          <span>{item.label}</span>
                          <SidebarMenuBadge className="tabular-nums">
                            {item.count.toLocaleString("en-IN")}
                          </SidebarMenuBadge>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarSeparator />
          </>
        )}

        {/* API-driven faceted filter accordion */}
        <div className="px-2 py-1">
          <Accordion
            multiple
            defaultValue={["categories", "price", "brands", "colours", "rating"]}
            className="border-sidebar-border bg-background/60"
          >
            {filters.categories.length > 0 && (
              <AccordionItem value="categories">
                <AccordionTrigger className="text-xs font-medium tracking-widest uppercase hover:no-underline">
                  Category
                </AccordionTrigger>
                <AccordionContent>
                  <FacetList
                    items={filters.categories}
                    selectedValues={activeFilters.categories}
                    onToggle={(label) => applyToggle("category", label)}
                  />
                </AccordionContent>
              </AccordionItem>
            )}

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

            {filters.brands.length > 0 && (
              <AccordionItem value="brands">
                <AccordionTrigger className="text-xs font-medium tracking-widest uppercase hover:no-underline">
                  Brands
                </AccordionTrigger>
                <AccordionContent>
                  <FacetList
                    items={filters.brands}
                    selectedValues={activeFilters.brands}
                    onToggle={(label) => applyToggle("brand", label)}
                  />
                </AccordionContent>
              </AccordionItem>
            )}

            {filters.colours.length > 0 && (
              <AccordionItem value="colours">
                <AccordionTrigger className="text-xs font-medium tracking-widest uppercase hover:no-underline">
                  Colour
                </AccordionTrigger>
                <AccordionContent>
                  <div className="flex flex-wrap gap-1.5">
                    {filters.colours.map((colour) => {
                      const isActive = activeFilters.colours.some(
                        (c) => c.toLowerCase() === colour.label.toLowerCase(),
                      );
                      return (
                        <Button
                          key={colour.label}
                          type="button"
                          size="xs"
                          variant={isActive ? "default" : "outline"}
                          onClick={() => applyToggle("colour", colour.label)}
                          className="text-xs font-normal"
                        >
                          {colour.label}
                          <span className="ml-1 opacity-70 tabular-nums">
                            {colour.count}
                          </span>
                        </Button>
                      );
                    })}
                  </div>
                </AccordionContent>
              </AccordionItem>
            )}

            {filters.ratings.length > 0 && (
              <AccordionItem value="rating">
                <AccordionTrigger className="text-xs font-medium tracking-widest uppercase hover:no-underline">
                  Customer rating
                </AccordionTrigger>
                <AccordionContent>
                  <div className="flex flex-col gap-1">
                    {filters.ratings.map((option) => {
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
                          className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-sm transition-colors duration-200 ${
                            isActive
                              ? "bg-primary text-primary-foreground"
                              : "text-foreground hover:bg-muted"
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <IconStarFilled className="size-3.5 shrink-0" />
                            <span>{option.label}</span>
                          </span>
                          <span
                            className={`text-xs tabular-nums ${
                              isActive
                                ? "text-primary-foreground/80"
                                : "text-muted-foreground"
                            }`}
                          >
                            {option.count.toLocaleString("en-IN")}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </AccordionContent>
              </AccordionItem>
            )}
          </Accordion>
        </div>
          </>
        )}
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
            {filters.totalProducts.toLocaleString("en-IN")} matching pieces
          </p>
        )}
      </SidebarFooter>
    </Sidebar>
  );
};

export default ShopSidebar;
