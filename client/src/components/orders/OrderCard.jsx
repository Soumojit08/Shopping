import { Link } from "react-router-dom";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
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

const OrderCard = ({ order }) => {
  const address = order.shippingAddressSnapshot || {};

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
          <Badge variant="default" className="capitalize">
            {order.status}
          </Badge>
          <Badge variant="outline" className="uppercase">
            {order.paymentMethod || "cod"}
          </Badge>
          <span className="ml-1 font-heading text-lg font-medium tabular-nums text-foreground">
            {formatPrice(order.totalAmount)}
          </span>
        </div>
      </div>

      <Separator className="my-5" />

      <div className="space-y-4">
        {(order.items || []).map((item) => {
          const imageUrl = normalizeImageUrl(item.productImg);
          const detailPath = item.productId ? `/product/${item.productId}` : "/shop";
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
                      SVN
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

              <span className="shrink-0 text-sm font-medium tabular-nums text-foreground">
                {formatPrice(item.lineTotal)}
              </span>
            </div>
          );
        })}
      </div>

      {address.city && (
        <div className="mt-5 rounded-2xl border border-border/70 bg-background/60 px-4 py-3 text-xs text-muted-foreground">
          <span className="font-medium text-foreground">
            {address.recipientName}
          </span>{" "}
          — {address.line1}
          {address.line2 ? `, ${address.line2}` : ""}, {address.city},{" "}
          {address.state} {address.postalCode}
        </div>
      )}
    </article>
  );
};

export default OrderCard;
