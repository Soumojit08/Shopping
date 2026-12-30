import { IconArrowRight, IconLoader2, IconShieldCheck } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { formatPrice } from "@/lib/format";

const CheckoutSummary = ({
  items,
  summary,
  notes,
  onNotesChange,
  canPlaceOrder,
  placing,
  error,
  onPlaceOrder,
}) => {
  return (
    <aside className="rounded-3xl border border-border bg-secondary/35 p-6 lg:sticky lg:top-24">
      <h2 className="font-heading text-lg font-medium tracking-tight text-foreground">
        Order Summary
      </h2>

      <div className="mt-4 divide-y divide-border/70">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-start justify-between gap-3 py-3 text-sm"
          >
            <div className="min-w-0">
              <p className="truncate font-medium text-foreground">{item.name}</p>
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

      <Separator className="my-5" />

      <div className="space-y-2">
        <label className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          Delivery note (optional)
        </label>
        <Textarea
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
          placeholder="Add gate code or delivery instructions"
          className="bg-background"
        />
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

      {error && <p className="mt-4 text-xs text-destructive">{error}</p>}

      <Button
        type="button"
        size="lg"
        disabled={!canPlaceOrder || placing}
        onClick={onPlaceOrder}
        className="mt-6 w-full text-xs font-medium tracking-widest uppercase"
      >
        {placing ? (
          <>
            <IconLoader2
              stroke={1.6}
              data-icon="inline-start"
              className="animate-spin"
            />
            Placing order
          </>
        ) : (
          <>
            Place order
            <IconArrowRight stroke={1.5} data-icon="inline-end" />
          </>
        )}
      </Button>

      <div className="mt-5 flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <IconShieldCheck stroke={1.5} className="size-4 text-foreground" />
        <span>Prices verified securely at checkout</span>
      </div>
    </aside>
  );
};

export default CheckoutSummary;
