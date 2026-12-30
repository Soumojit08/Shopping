import {
  IconBan,
  IconBox,
  IconCheck,
  IconClipboardCheck,
  IconHomeCheck,
  IconReceipt,
  IconRotate2,
  IconTruck,
} from "@tabler/icons-react";

const TRACKING_STEPS = [
  { key: "pending", label: "Placed", icon: IconReceipt },
  { key: "confirmed", label: "Confirmed", icon: IconClipboardCheck },
  { key: "processing", label: "Packed", icon: IconBox },
  { key: "shipped", label: "Shipped", icon: IconTruck },
  { key: "delivered", label: "Delivered", icon: IconHomeCheck },
];

const STATUS_INDEX = {
  pending: 0,
  confirmed: 1,
  processing: 2,
  shipped: 3,
  delivered: 4,
};

const formatEstimatedDelivery = (createdAt) => {
  if (!createdAt) return null;
  const date = new Date(createdAt);
  date.setDate(date.getDate() + 5);
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const OrderTrackingTimeline = ({ status, createdAt }) => {
  if (status === "cancelled" || status === "returned") {
    const isCancelled = status === "cancelled";
    const Icon = isCancelled ? IconBan : IconRotate2;

    return (
      <div className="flex items-center gap-3 rounded-2xl border border-border bg-muted/60 px-4 py-3 text-sm">
        <Icon stroke={1.6} className="size-4 shrink-0 text-muted-foreground" />
        <div>
          <p className="font-medium text-foreground capitalize">
            Order {status}
          </p>
          <p className="text-xs text-muted-foreground">
            {isCancelled
              ? "This order was cancelled and will not be shipped."
              : "This order has been returned."}
          </p>
        </div>
      </div>
    );
  }

  const activeIndex = STATUS_INDEX[status] ?? 0;
  const eta = status !== "delivered" ? formatEstimatedDelivery(createdAt) : null;

  return (
    <div className="rounded-2xl border border-border/70 bg-background/70 p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
          Tracking status
        </p>
        {eta ? (
          <p className="text-xs text-muted-foreground">
            Est. delivery{" "}
            <span className="font-medium text-foreground">{eta}</span>
          </p>
        ) : (
          <p className="text-xs font-medium text-foreground">
            Delivered to your address
          </p>
        )}
      </div>

      {/* Desktop horizontal stepper */}
      <ol className="hidden grid-cols-5 gap-2 sm:grid">
        {TRACKING_STEPS.map((step, index) => {
          const Icon = step.icon;
          const isCompleted = index < activeIndex;
          const isCurrent = index === activeIndex;
          const isReached = isCompleted || isCurrent;

          return (
            <li key={step.key} className="relative flex flex-col items-center">
              {index > 0 && (
                <div
                  aria-hidden="true"
                  className={`absolute top-4 right-1/2 left-0 -ml-2 h-px -translate-y-1/2 ${
                    isReached ? "bg-primary" : "bg-border"
                  }`}
                />
              )}
              {index < TRACKING_STEPS.length - 1 && (
                <div
                  aria-hidden="true"
                  className={`absolute top-4 right-0 left-1/2 -mr-2 h-px -translate-y-1/2 ${
                    index < activeIndex ? "bg-primary" : "bg-border"
                  }`}
                />
              )}

              <div
                className={`relative z-10 flex size-8 items-center justify-center rounded-full border transition-colors ${
                  isCurrent
                    ? "border-primary bg-primary text-primary-foreground ring-4 ring-primary/15"
                    : isCompleted
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground"
                }`}
              >
                {isCompleted ? (
                  <IconCheck stroke={2} className="size-3.5" />
                ) : (
                  <Icon stroke={1.5} className="size-3.5" />
                )}
              </div>

              <span
                className={`mt-2 text-center text-xs ${
                  isCurrent
                    ? "font-medium text-foreground"
                    : isCompleted
                      ? "text-foreground"
                      : "text-muted-foreground"
                }`}
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>

      {/* Mobile vertical timeline */}
      <ol className="space-y-3 sm:hidden">
        {TRACKING_STEPS.map((step, index) => {
          const Icon = step.icon;
          const isCompleted = index < activeIndex;
          const isCurrent = index === activeIndex;

          return (
            <li key={step.key} className="flex items-center gap-3">
              <div
                className={`flex size-7 shrink-0 items-center justify-center rounded-full border ${
                  isCurrent || isCompleted
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground"
                }`}
              >
                {isCompleted ? (
                  <IconCheck stroke={2} className="size-3.5" />
                ) : (
                  <Icon stroke={1.5} className="size-3.5" />
                )}
              </div>
              <span
                className={`text-sm ${
                  isCurrent
                    ? "font-medium text-foreground"
                    : isCompleted
                      ? "text-foreground"
                      : "text-muted-foreground"
                }`}
              >
                {step.label}
                {isCurrent && (
                  <span className="ml-2 text-xs text-muted-foreground">
                    (Current)
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export default OrderTrackingTimeline;
