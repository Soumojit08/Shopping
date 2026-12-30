import { Link } from "react-router-dom";
import { IconArrowLeft, IconTrash } from "@tabler/icons-react";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import CartItemRow from "@/components/cart/CartItemRow";
import CartSummary from "@/components/cart/CartSummary";
import CartEmptyState from "@/components/cart/CartEmptyState";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/context/cart-context";

const CartSkeleton = () => (
  <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
    <div className="space-y-6 lg:col-span-8">
      {Array.from({ length: 2 }).map((_, idx) => (
        <div key={idx} className="flex gap-5">
          <Skeleton className="h-32 w-24 shrink-0 rounded-2xl" />
          <div className="flex-1 space-y-3 py-1">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-28" />
          </div>
        </div>
      ))}
    </div>
    <div className="lg:col-span-4">
      <Skeleton className="h-96 w-full rounded-3xl" />
    </div>
  </div>
);

const Cart = () => {
  const {
    items,
    summary,
    itemCount,
    loading,
    error,
    mutatingId,
    isSignedIn,
    refreshCart,
    updateItemQuantity,
    removeItem,
    clearCart,
  } = useCart();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-8 sm:py-14 lg:px-10">
          <div className="mb-8 flex flex-col justify-between gap-4 border-b border-border pb-6 sm:mb-10 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
                Shopping Bag
              </p>
              <h1 className="mt-2 font-heading text-3xl font-medium tracking-tight text-foreground sm:text-5xl">
                Your Bag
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
                  onClick={clearCart}
                  className="text-xs font-medium tracking-widest uppercase hover:text-destructive"
                >
                  <IconTrash stroke={1.5} data-icon="inline-start" />
                  Clear bag
                </Button>
              )}
            </div>
          </div>

          {loading ? (
            <CartSkeleton />
          ) : !isSignedIn ? (
            <CartEmptyState isSignedIn={false} />
          ) : error ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-secondary/30 py-20 text-center">
              <p className="text-sm text-muted-foreground">{error}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={refreshCart}
                className="mt-4 text-xs font-medium tracking-widest uppercase"
              >
                Try again
              </Button>
            </div>
          ) : items.length === 0 ? (
            <CartEmptyState isSignedIn={true} />
          ) : (
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
              <div className="lg:col-span-8">
                {items.map((item, idx) => (
                  <div key={item.id}>
                    <CartItemRow
                      item={item}
                      busy={mutatingId === `item:${item.id}`}
                      onUpdateQuantity={updateItemQuantity}
                      onRemove={removeItem}
                    />
                    {idx < items.length - 1 && <Separator />}
                  </div>
                ))}
              </div>

              <div className="lg:col-span-4">
                <CartSummary summary={summary} />
              </div>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Cart;
