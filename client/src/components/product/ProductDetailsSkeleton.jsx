import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

const ProductDetailsSkeleton = () => (
  <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12 lg:px-10">
    <Skeleton className="mb-8 h-4 w-64" />
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
      <div className="lg:col-span-7">
        <AspectRatio ratio={3 / 4}>
          <Skeleton className="h-full w-full rounded-3xl" />
        </AspectRatio>
      </div>
      <div className="space-y-6 lg:col-span-5">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-8 w-32" />
        <Separator />
        <div className="flex gap-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-10 w-12 rounded-3xl" />
          ))}
        </div>
        <Skeleton className="h-10 w-full rounded-3xl" />
        <Skeleton className="h-40 w-full rounded-2xl" />
      </div>
    </div>
  </div>
);

export default ProductDetailsSkeleton;
