import { IconColumns3, IconLayoutGrid } from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SidebarTrigger } from "@/components/ui/sidebar";

const sortOptions = [
  { value: "default", label: "Featured" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating_desc", label: "Top Rated" },
];

const ShopToolbar = ({
  activeFilterCount,
  loading,
  error,
  startIndex,
  endIndex,
  total,
  denseGrid,
  onDensityChange,
  sort,
  onSortChange,
}) => {
  const activeSortLabel =
    sortOptions.find((option) => option.value === sort)?.label || "Featured";

  return (
    <div className="sticky top-16 z-30 border-y border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8 lg:px-10">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-3xl border border-border bg-secondary/50 pr-3 pl-1">
            <SidebarTrigger />
            <span className="text-xs font-medium tracking-widest text-foreground uppercase">
              Filters
            </span>
            {activeFilterCount > 0 && (
              <Badge className="ml-1 tabular-nums">{activeFilterCount}</Badge>
            )}
          </div>

          {!loading && !error && (
            <span className="hidden text-xs tracking-wider text-muted-foreground tabular-nums sm:inline">
              Showing {startIndex}–{endIndex} of {total.toLocaleString("en-IN")}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1 rounded-3xl border border-border p-1 md:flex">
            <Button
              type="button"
              size="icon-xs"
              variant={denseGrid ? "ghost" : "secondary"}
              aria-label="Three column editorial view"
              onClick={() => onDensityChange(false)}
            >
              <IconColumns3 stroke={1.5} />
            </Button>
            <Button
              type="button"
              size="icon-xs"
              variant={denseGrid ? "secondary" : "ghost"}
              aria-label="Four column grid view"
              onClick={() => onDensityChange(true)}
            >
              <IconLayoutGrid stroke={1.5} />
            </Button>
          </div>

          <Select
            value={sort}
            onValueChange={(nextSort) => {
              if (nextSort) {
                onSortChange(nextSort);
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
  );
};

export default ShopToolbar;
