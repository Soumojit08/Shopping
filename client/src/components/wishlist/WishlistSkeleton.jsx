import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Skeleton } from "@/components/ui/skeleton";

const WishlistSkeleton = () => (
  <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-12 lg:grid-cols-4">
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
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-8 w-full rounded-4xl" />
        </div>
      </div>
    ))}
  </div>
);

export default WishlistSkeleton;
