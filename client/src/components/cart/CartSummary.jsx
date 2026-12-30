import { Link } from "react-router-dom";
import {
  IconArrowRight,
  IconRotate,
  IconShieldCheck,
  IconTruck,
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { formatPrice } from "@/lib/format";

const CartSummary = ({ summary }) => {
  const progressValue = Math.min(
    100,
    Math.round((summary.subtotal / summary.freeShippingThreshold) * 100),
  );
  const qualifiesForFreeShipping = summary.remainingForFreeShipping <= 0;

  return (
    <aside className="rounded-3xl border border-border bg-secondary/35 p-6 lg:sticky lg:top-24">
      <h2 className="font-heading text-lg font-medium tracking-tight text-foreground">
        Order Summary
      </h2>

      {/* Free shipping progress */}
      <div className="mt-5 space-y-2 rounded-2xl border border-border/70 bg-background/70 p-4">
        <p className="text-xs leading-relaxed text-muted-foreground">
          {qualifiesForFreeShipping ? (
            <span className="font-medium text-foreground">
              You have unlocked complimentary express shipping.
            </span>
          ) : (
            <>
              Add{" "}
              <span className="font-medium text-foreground tabular-nums">
                {formatPrice(summary.remainingForFreeShipping)}
              </span>{" "}
              more for complimentary express shipping.
            </>
          )}
        </p>
        <Progress value={progressValue} />
      </div>

      <dl className="mt-6 space-y-3 text-sm">
        <div className="flex items-center justify-between">
          <dt className="text-muted-foreground">
            Subtotal ({summary.itemCount}{" "}
            {summary.itemCount === 1 ? "item" : "items"})
          </dt>
          <dd className="font-medium tabular-nums text-foreground">
            {formatPrice(summary.subtotal)}
          </dd>
        </div>

        <div className="flex items-center justify-between">
          <dt className="text-muted-foreground">Shipping</dt>
          <dd className="font-medium tabular-nums text-foreground">
            {summary.shippingFee === 0
              ? "Free"
              : formatPrice(summary.shippingFee)}
          </dd>
        </div>
      </dl>

      <Separator className="my-5" />

      <div className="flex items-baseline justify-between">
        <span className="text-sm font-medium tracking-wider text-foreground uppercase">
          Total
        </span>
        <div className="text-right">
          <span className="font-heading text-2xl font-medium tabular-nums text-foreground">
            {formatPrice(summary.total)}
          </span>
          <p className="text-xs text-muted-foreground">Inclusive of all taxes</p>
        </div>
      </div>

      <div className="mt-6 space-y-2.5">
        <Button
          size="lg"
          nativeButton={false}
          render={<Link to="/checkout" />}
          className="w-full text-xs font-medium tracking-widest uppercase"
        >
          Proceed to checkout
          <IconArrowRight stroke={1.5} data-icon="inline-end" />
        </Button>
        <Button
          variant="outline"
          size="lg"
          nativeButton={false}
          render={<Link to="/shop" />}
          className="w-full text-xs font-medium tracking-widest uppercase"
        >
          Continue shopping
        </Button>
      </div>

      <div className="mt-6 space-y-2.5 border-t border-border pt-5 text-xs text-muted-foreground">
        <div className="flex items-center gap-2.5">
          <IconTruck stroke={1.5} className="size-4 shrink-0 text-foreground" />
          <span>Dispatches within 1–2 business days</span>
        </div>
        <div className="flex items-center gap-2.5">
          <IconRotate stroke={1.5} className="size-4 shrink-0 text-foreground" />
          <span>30-day complimentary returns & exchanges</span>
        </div>
        <div className="flex items-center gap-2.5">
          <IconShieldCheck
            stroke={1.5}
            className="size-4 shrink-0 text-foreground"
          />
          <span>Secure encrypted checkout</span>
        </div>
      </div>
    </aside>
  );
};

export default CartSummary;
