import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

const CartSkeleton = () => (
  <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
    <div className="lg:col-span-8">
      {Array.from({ length: 3 }).map((_, idx) => (
        <div key={idx}>
          <div className="flex gap-4 py-6 sm:gap-6">
            <Skeleton className="aspect-3/4 w-24 shrink-0 rounded-2xl sm:w-28" />
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-4 w-3/4" />
                  <div className="flex items-center gap-2 pt-1">
                    <Skeleton className="h-5 w-16 rounded-3xl" />
                    <Skeleton className="h-3 w-14" />
                  </div>
                </div>
                <div className="space-y-1.5 sm:items-end">
                  <Skeleton className="h-5 w-20" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <Skeleton className="h-8 w-28 rounded-3xl" />
                <Skeleton className="h-7 w-20 rounded-3xl" />
              </div>
            </div>
          </div>
          {idx < 2 && <Separator />}
        </div>
      ))}
    </div>

    <div className="lg:col-span-4">
      <div className="rounded-3xl border border-border bg-secondary/35 p-6">
        <Skeleton className="h-6 w-36" />

        <div className="mt-5 space-y-3 rounded-2xl border border-border/70 bg-background/70 p-4">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-full rounded-full" />
        </div>

        <div className="mt-6 space-y-3">
          <div className="flex justify-between">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-16" />
          </div>
          <div className="flex justify-between">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-12" />
          </div>
        </div>

        <Separator className="my-5" />

        <div className="flex items-baseline justify-between">
          <Skeleton className="h-4 w-14" />
          <div className="space-y-1.5">
            <Skeleton className="ml-auto h-7 w-24" />
            <Skeleton className="h-3 w-28" />
          </div>
        </div>

        <div className="mt-6 space-y-2.5">
          <Skeleton className="h-10 w-full rounded-4xl" />
          <Skeleton className="h-10 w-full rounded-4xl" />
        </div>

        <div className="mt-6 space-y-2.5 border-t border-border pt-5">
          <Skeleton className="h-3 w-48" />
          <Skeleton className="h-3 w-52" />
          <Skeleton className="h-3 w-40" />
        </div>
      </div>
    </div>
  </div>
);

export default CartSkeleton;
