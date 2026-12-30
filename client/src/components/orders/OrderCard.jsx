import { Link } from "react-router-dom";
import {
  IconArrowRight,
  IconLoader2,
  IconStar,
  IconX,
} from "@tabler/icons-react";
import OrderTrackingTimeline from "@/components/orders/OrderTrackingTimeline";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { formatPrice, normalizeImageUrl } from "@/lib/format";

const formatDate = (value) => {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const OrderCard = ({ order, cancelling, onCancel }) => {
  const address = order.shippingAddressSnapshot || {};
  const canCancel = ["pending", "confirmed"].includes(order.status);

  return (
    <article className="rounded-3xl border border-border bg-secondary/25 p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="font-heading text-base font-semibold tracking-wider text-foreground tabular-nums">
            {order.orderNumber}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Placed on {formatDate(order.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant={order.status === "cancelled" ? "outline" : "default"}
            className="capitalize"
          >
            {order.status}
          </Badge>
          <Badge variant="outline" className="uppercase">
            {order.paymentMethod || "cod"}
          </Badge>
          {order.paymentStatus && (
            <Badge variant="secondary" className="capitalize">
              {order.paymentStatus}
            </Badge>
          )}
          <span className="ml-1 font-heading text-lg font-medium tabular-nums text-foreground">
            {formatPrice(order.totalAmount)}
          </span>
        </div>
      </div>

      {/* Live status tracking stepper */}
      <div className="mt-5">
        <OrderTrackingTimeline
          status={order.status}
          createdAt={order.createdAt}
        />
      </div>

      <Separator className="my-5" />

      <div className="space-y-4">
        {(order.items || []).map((item) => {
          const imageUrl = normalizeImageUrl(item.productImg);
          const detailPath = item.productId
            ? `/product/${item.productId}`
            : "/shop";
          return (
            <div key={item.id} className="flex items-center gap-4">
              <Link to={detailPath} className="w-16 shrink-0">
                <AspectRatio
                  ratio={3 / 4}
                  className="overflow-hidden rounded-xl border border-border/70 bg-muted"
                >
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={item.productName}
                      loading="lazy"
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-secondary text-xs text-muted-foreground">
                      SPT
                    </div>
                  )}
                </AspectRatio>
              </Link>

              <div className="min-w-0 flex-1">
                <Link
                  to={detailPath}
                  className="line-clamp-1 text-sm font-medium text-foreground transition-colors hover:text-muted-foreground"
                >
                  {item.productName}
                </Link>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {item.productBrand ? `${item.productBrand} · ` : ""}
                  Size {item.size} · Qty {item.quantity}
                </p>
              </div>

              <div className="flex shrink-0 flex-col items-end gap-2">
                <span className="text-sm font-medium tabular-nums text-foreground">
                  {formatPrice(item.lineTotal)}
                </span>
                {order.status === "delivered" && item.productId && (
                  <Button
                    variant="outline"
                    size="xs"
                    nativeButton={false}
                    render={
                      <Link to={`/product/${item.productId}#reviews`} />
                    }
                    className="gap-1 text-xs font-medium tracking-wider uppercase shadow-none"
                  >
                    <IconStar stroke={1.5} className="size-3" />
                    {item.hasReviewed ? "Edit review" : "Write review"}
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Separator className="my-5" />

      {/* Totals & Address */}
      <div className="grid gap-4 sm:grid-cols-2 sm:items-end">
        {address.city ? (
          <div className="rounded-2xl border border-border/70 bg-background/60 px-4 py-3 text-xs text-muted-foreground">
            <p className="mb-1 text-xs font-medium tracking-widest uppercase">
              Shipping to
            </p>
            <p className="font-medium text-foreground">
              {address.recipientName}
            </p>
            <p>
              {address.line1}
              {address.line2 ? `, ${address.line2}` : ""}, {address.city},{" "}
              {address.state} {address.postalCode}
            </p>
          </div>
        ) : (
          <span />
        )}

        <dl className="space-y-1.5 text-xs sm:text-right">
          <div className="flex justify-between sm:justify-end sm:gap-6">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd className="font-medium tabular-nums text-foreground">
              {formatPrice(order.subtotal)}
            </dd>
          </div>
          <div className="flex justify-between sm:justify-end sm:gap-6">
            <dt className="text-muted-foreground">Shipping</dt>
            <dd className="font-medium tabular-nums text-foreground">
              {Number(order.shippingFee) === 0
                ? "Free"
                : formatPrice(order.shippingFee)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-border/70 pt-1.5 text-sm sm:justify-end sm:gap-6">
            <dt className="font-medium text-foreground">Total</dt>
            <dd className="font-heading font-semibold tabular-nums text-foreground">
              {formatPrice(order.totalAmount)}
            </dd>
          </div>
        </dl>
      </div>

      {/* Actions */}
      <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
        {canCancel && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={cancelling}
            onClick={() => onCancel(order.id)}
            className="text-xs font-medium tracking-widest uppercase hover:text-destructive"
          >
            {cancelling ? (
              <IconLoader2
                stroke={1.6}
                data-icon="inline-start"
                className="animate-spin"
              />
            ) : (
              <IconX stroke={1.6} data-icon="inline-start" />
            )}
            Cancel order
          </Button>
        )}

        <Button
          size="sm"
          nativeButton={false}
          render={<Link to="/shop" />}
          className="text-xs font-medium tracking-widest uppercase"
        >
          Shop more
          <IconArrowRight stroke={1.5} data-icon="inline-end" />
        </Button>
      </div>
    </article>
  );
};

export default OrderCard;
