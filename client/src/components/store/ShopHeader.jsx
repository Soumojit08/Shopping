import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

const ShopHeader = ({
  heading,
  loading,
  total,
  perPage,
  page,
  totalPages,
}) => {
  return (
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
            {loading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <p className="font-heading text-2xl font-medium tracking-tight text-foreground tabular-nums">
                {total.toLocaleString("en-IN")}
              </p>
            )}
            <p className="mt-0.5">Pieces</p>
          </div>
          <div className="h-8 w-px bg-border" />
          <div>
            <p className="font-heading text-2xl font-medium tracking-tight text-foreground tabular-nums">
              {perPage}
            </p>
            <p className="mt-0.5">Per page</p>
          </div>
          <div className="h-8 w-px bg-border" />
          <div>
            {loading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <p className="font-heading text-2xl font-medium tracking-tight text-foreground tabular-nums">
                {`${page}/${Math.max(1, totalPages)}`}
              </p>
            )}
            <p className="mt-0.5">Page</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ShopHeader;
