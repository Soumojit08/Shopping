import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

const ProductDetailsSkeleton = () => (
  <>
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-10 lg:px-10">
      {/* Breadcrumb skeleton */}
      <div className="mb-6 flex items-center gap-2 sm:mb-8">
        <Skeleton className="h-3 w-12" />
        <Skeleton className="h-3 w-3" />
        <Skeleton className="h-3 w-12" />
        <Skeleton className="h-3 w-3" />
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-3 w-3" />
        <Skeleton className="h-3 w-40" />
      </div>

      {/* Main 12-column split skeleton */}
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-7">
          <AspectRatio ratio={3 / 4}>
            <Skeleton className="h-full w-full rounded-3xl" />
          </AspectRatio>
          <Skeleton className="mt-4 h-8 w-36 rounded-4xl" />
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-5 w-16 rounded-3xl" />
          </div>

          <div className="space-y-2">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-4/5" />
          </div>

          <div className="flex items-baseline justify-between gap-3">
            <div className="flex items-baseline gap-2.5">
              <Skeleton className="h-8 w-28" />
              <Skeleton className="h-3 w-32" />
            </div>
            <Skeleton className="h-4 w-24" />
          </div>

          <Separator />

          <div className="space-y-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-4 w-24" />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-3 w-16" />
            </div>
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} className="h-9 w-12 rounded-4xl" />
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Skeleton className="h-10 w-28 rounded-4xl" />
            <div className="flex flex-1 gap-2">
              <Skeleton className="h-10 flex-1 rounded-4xl" />
              <Skeleton className="h-10 w-10 rounded-4xl" />
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-border bg-secondary/35 p-4">
            <Skeleton className="h-3 w-56" />
            <Skeleton className="h-3 w-60" />
            <Skeleton className="h-3 w-52" />
          </div>

          <div className="space-y-2 rounded-2xl border border-border p-4">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-5/6" />
            <Skeleton className="h-3 w-2/3" />
          </div>
        </div>
      </div>
    </section>

    {/* Related products skeleton */}
    <section className="border-t border-border bg-secondary/25">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-20 lg:px-10">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-8 w-52" />
          </div>
          <Skeleton className="h-8 w-32 rounded-4xl" />
        </div>

        <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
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
                <Skeleton className="h-8 w-full rounded-4xl" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  </>
);

export default ProductDetailsSkeleton;
