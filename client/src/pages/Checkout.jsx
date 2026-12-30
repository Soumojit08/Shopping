import { Link } from "react-router-dom";
import { IconArrowLeft, IconShoppingBag } from "@tabler/icons-react";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import CartSummary from "@/components/cart/CartSummary";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/cart-context";
import { formatPrice } from "@/lib/format";

const Checkout = () => {
  const { items, summary, loading } = useCart();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-8 sm:py-14 lg:px-10">
          <div className="mb-8 flex flex-col justify-between gap-4 border-b border-border pb-6 sm:mb-10 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
                Order Review
              </p>
              <h1 className="mt-2 font-heading text-3xl font-medium tracking-tight text-foreground sm:text-5xl">
                Checkout
              </h1>
            </div>

            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<Link to="/cart" />}
              className="w-fit text-xs font-medium tracking-widest text-muted-foreground uppercase hover:text-foreground"
            >
              <IconArrowLeft stroke={1.5} data-icon="inline-start" />
              Back to bag
            </Button>
          </div>

          {!loading && items.length === 0 ? (
            <div className="mx-auto flex max-w-md flex-col items-center justify-center rounded-3xl border border-border bg-secondary/30 px-6 py-20 text-center">
              <div className="flex size-12 items-center justify-center rounded-full border border-border bg-background text-foreground">
                <IconShoppingBag stroke={1.4} className="size-5" />
              </div>
              <h2 className="mt-6 font-heading text-2xl font-medium tracking-tight">
                Your bag is empty
              </h2>
              <p className="mt-3 text-sm text-muted-foreground">
                Add garments to your bag before checking out.
              </p>
              <Button
                size="lg"
                nativeButton={false}
                render={<Link to="/shop" />}
                className="mt-8 px-6 text-xs font-medium tracking-widest uppercase"
              >
                Explore the archive
              </Button>
            </div>
          ) : (
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
              <div className="space-y-6 lg:col-span-8">
                <div className="rounded-3xl border border-border bg-secondary/30 p-6">
                  <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
                    Step 01
                  </p>
                  <h2 className="mt-2 font-heading text-xl font-medium text-foreground">
                    Shipping address
                  </h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Saved addresses and delivery selection will connect here.
                  </p>
                </div>

                <div className="rounded-3xl border border-border bg-secondary/30 p-6">
                  <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
                    Step 02
                  </p>
                  <h2 className="mt-2 font-heading text-xl font-medium text-foreground">
                    Items ({items.length})
                  </h2>
                  <div className="mt-4 divide-y divide-border">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-4 py-3 text-sm"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium text-foreground">
                            {item.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Size {item.size} · Qty {item.quantity}
                          </p>
                        </div>
                        <span className="shrink-0 font-medium tabular-nums text-foreground">
                          {formatPrice(item.lineTotal)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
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

export default Checkout;
