import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";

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

const ShopPagination = ({
  page,
  totalPages,
  total,
  startIndex,
  endIndex,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;

  const pageNumbers = getPageNumbers(page, totalPages);

  return (
    <nav
      aria-label="Pagination"
      className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 sm:flex-row"
    >
      <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase tabular-nums">
        Showing {startIndex}–{endIndex} of {total.toLocaleString("en-IN")}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="text-xs font-medium tracking-widest uppercase"
        >
          <IconChevronLeft stroke={1.6} data-icon="inline-start" />
          Prev
        </Button>

        {pageNumbers.map((item) =>
          typeof item === "string" ? (
            <span key={item} className="px-2 text-xs text-muted-foreground">
              ...
            </span>
          ) : (
            <Button
              key={item}
              size="icon-sm"
              variant={item === page ? "default" : "ghost"}
              onClick={() => onPageChange(item)}
              className="text-xs tabular-nums"
            >
              {item}
            </Button>
          ),
        )}

        <Button
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="text-xs font-medium tracking-widest uppercase"
        >
          Next
          <IconChevronRight stroke={1.6} data-icon="inline-end" />
        </Button>
      </div>
    </nav>
  );
};

export default ShopPagination;
