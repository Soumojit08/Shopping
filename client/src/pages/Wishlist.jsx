import { Link } from "react-router-dom";
import { IconArrowLeft, IconTrash } from "@tabler/icons-react";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import WishlistCard from "@/components/wishlist/WishlistCard";
import WishlistSkeleton from "@/components/wishlist/WishlistSkeleton";
import WishlistEmptyState from "@/components/wishlist/WishlistEmptyState";
import { Button } from "@/components/ui/button";
import { useWishlist } from "@/context/wishlist-context";

const Wishlist = () => {
  const {
    items,
    itemCount,
    loading,
    error,
    mutatingId,
    isSignedIn,
    refreshWishlist,
    clearWishlist,
  } = useWishlist();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-8 sm:py-14 lg:px-10">
          <div className="mb-8 flex flex-col justify-between gap-4 border-b border-border pb-6 sm:mb-10 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
                Saved Pieces
              </p>
              <h1 className="mt-2 font-heading text-3xl font-medium tracking-tight text-foreground sm:text-5xl">
                Wishlist
                {itemCount > 0 && (
                  <span className="ml-3 text-xl font-normal text-muted-foreground tabular-nums sm:text-2xl">
                    ({itemCount})
                  </span>
                )}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                nativeButton={false}
                render={<Link to="/shop" />}
                className="text-xs font-medium tracking-widest text-muted-foreground uppercase hover:text-foreground"
              >
                <IconArrowLeft stroke={1.5} data-icon="inline-start" />
                Continue shopping
              </Button>

              {isSignedIn && items.length > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={mutatingId === "clear"}
                  onClick={clearWishlist}
                  className="text-xs font-medium tracking-widest uppercase hover:text-destructive"
                >
                  <IconTrash stroke={1.5} data-icon="inline-start" />
                  Clear wishlist
                </Button>
              )}
            </div>
          </div>

          {loading ? (
            <WishlistSkeleton />
          ) : !isSignedIn ? (
            <WishlistEmptyState isSignedIn={false} />
          ) : error ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-secondary/30 py-20 text-center">
              <p className="text-sm text-muted-foreground">{error}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={refreshWishlist}
                className="mt-4 text-xs font-medium tracking-widest uppercase"
              >
                Try again
              </Button>
            </div>
          ) : items.length === 0 ? (
            <WishlistEmptyState isSignedIn={true} />
          ) : (
            <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-12 lg:grid-cols-4">
              {items.map((item) => (
                <WishlistCard key={item.productId} item={item} />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Wishlist;
