import { Link } from "react-router-dom";
import { IconArrowRight, IconCheck } from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { formatPrice } from "@/lib/format";

const OrderConfirmation = ({ confirmation }) => {
  const { order, items } = confirmation;
  const address = order.shippingAddressSnapshot;

  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-border bg-secondary/30 p-6 sm:p-10">
      <div className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <IconCheck stroke={2} className="size-6" />
      </div>

      <p className="mt-6 text-xs font-medium tracking-widest text-muted-foreground uppercase">
        Order Confirmed
      </p>
      <h1 className="mt-2 font-heading text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
        Thank you for your order
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Your order has been received and saved to your account.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-background/80 px-4 py-3">
        <span className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
          Order Number
        </span>
        <span className="font-heading text-sm font-semibold tracking-wider text-foreground tabular-nums">
          {order.orderNumber}
        </span>
        <Badge variant="secondary" className="ml-auto capitalize">
          {order.status}
        </Badge>
      </div>

      <div className="mt-6 space-y-2 text-sm">
        <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
          Shipping to
        </p>
        <p className="font-medium text-foreground">{address.recipientName}</p>
        <p className="text-muted-foreground">
          {address.line1}
          {address.line2 ? `, ${address.line2}` : ""}, {address.city},{" "}
          {address.state} {address.postalCode}
        </p>
      </div>

      <Separator className="my-6" />

      <div className="space-y-2 text-sm">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-3"
          >
            <span className="truncate text-muted-foreground">
              {item.productName} ({item.size} × {item.quantity})
            </span>
            <span className="shrink-0 font-medium tabular-nums text-foreground">
              {formatPrice(item.lineTotal)}
            </span>
          </div>
        ))}
      </div>

      <Separator className="my-6" />

      <div className="flex items-baseline justify-between">
        <span className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
          Total
        </span>
        <span className="font-heading text-2xl font-medium tabular-nums text-foreground">
          {formatPrice(order.totalAmount)}
        </span>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button
          size="lg"
          nativeButton={false}
          render={<Link to="/orders" />}
          className="flex-1 text-xs font-medium tracking-widest uppercase"
        >
          View orders
          <IconArrowRight stroke={1.5} data-icon="inline-end" />
        </Button>
        <Button
          variant="outline"
          size="lg"
          nativeButton={false}
          render={<Link to="/shop" />}
          className="flex-1 text-xs font-medium tracking-widest uppercase"
        >
          Continue shopping
        </Button>
      </div>
    </div>
  );
};

export default OrderConfirmation;
