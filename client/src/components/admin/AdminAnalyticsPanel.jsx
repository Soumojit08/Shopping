import {
  IconChartAreaLine,
  IconChartBar,
  IconChartDonut,
  IconFilter,
  IconReceipt,
} from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const statusSlots = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
];

const categorySlots = ["Jackets", "Tops", "Jeans", "Kurtas", "Sarees"];

const funnelSlots = [
  { stage: "Store Visits", note: "Session tracking slot" },
  { stage: "Product Views", note: "Detail page views slot" },
  { stage: "Added to Bag", note: "Cart event slot" },
  { stage: "Orders Placed", note: "Checkout conversion slot" },
];

const AdminAnalyticsPanel = ({ detailed = false }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Revenue Trend Slot */}
        <Card className="rounded-2xl border-border lg:col-span-2">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div className="space-y-1">
              <CardTitle className="font-heading text-lg font-medium tracking-tight">
                Revenue Trend
              </CardTitle>
              <CardDescription className="text-xs">
                Daily and monthly revenue chart module
              </CardDescription>
            </div>
            <Badge
              variant="outline"
              className="text-xs font-medium tracking-wider uppercase"
            >
              Planned
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-secondary/25 px-6 text-center">
              <IconChartAreaLine
                stroke={1.3}
                className="size-8 text-muted-foreground"
              />
              <p className="mt-3 text-sm font-medium text-foreground">
                Revenue time-series chart
              </p>
              <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                Connect order history aggregation to visualize gross sales, net
                revenue, and refund trends over 7d, 30d, and 90d ranges.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Orders by Status Slot */}
        <Card className="rounded-2xl border-border">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div className="space-y-1">
              <CardTitle className="font-heading text-lg font-medium tracking-tight">
                Orders by Status
              </CardTitle>
              <CardDescription className="text-xs">
                Fulfillment pipeline distribution
              </CardDescription>
            </div>
            <IconChartDonut
              stroke={1.4}
              className="size-5 shrink-0 text-muted-foreground"
            />
          </CardHeader>
          <CardContent className="space-y-3">
            {statusSlots.map((label) => (
              <div key={label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">{label}</span>
                  <span className="text-muted-foreground tabular-nums">—</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                  <div className="h-full w-0 rounded-full bg-primary" />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Top Categories Slot */}
        <Card className="rounded-2xl border-border">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div className="space-y-1">
              <CardTitle className="font-heading text-lg font-medium tracking-tight">
                Top Categories
              </CardTitle>
              <CardDescription className="text-xs">
                Sales and wishlist share by garment category
              </CardDescription>
            </div>
            <IconChartBar
              stroke={1.4}
              className="size-5 shrink-0 text-muted-foreground"
            />
          </CardHeader>
          <CardContent className="space-y-2.5">
            {categorySlots.map((cat) => (
              <div
                key={cat}
                className="flex items-center justify-between rounded-xl border border-border bg-secondary/20 px-4 py-2.5 text-sm"
              >
                <span className="font-medium text-foreground">{cat}</span>
                <span className="text-xs text-muted-foreground">
                  Metric slot
                </span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Conversion Funnel or Recent Activity */}
        {detailed ? (
          <Card className="rounded-2xl border-border">
            <CardHeader className="flex flex-row items-start justify-between gap-4">
              <div className="space-y-1">
                <CardTitle className="font-heading text-lg font-medium tracking-tight">
                  Conversion Funnel
                </CardTitle>
                <CardDescription className="text-xs">
                  Storefront journey drop-off stages
                </CardDescription>
              </div>
              <IconFilter
                stroke={1.4}
                className="size-5 shrink-0 text-muted-foreground"
              />
            </CardHeader>
            <CardContent className="space-y-2.5">
              {funnelSlots.map((item, idx) => (
                <div
                  key={item.stage}
                  className="flex items-center justify-between rounded-xl border border-border bg-secondary/20 px-4 py-2.5"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex size-6 items-center justify-center rounded-full border border-border bg-background text-xs font-medium tabular-nums">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {item.stage}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.note}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    —
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        ) : (
          <Card className="rounded-2xl border-border">
            <CardHeader className="flex flex-row items-start justify-between gap-4">
              <div className="space-y-1">
                <CardTitle className="font-heading text-lg font-medium tracking-tight">
                  Recent Orders
                </CardTitle>
                <CardDescription className="text-xs">
                  Latest customer purchases awaiting review
                </CardDescription>
              </div>
              <IconReceipt
                stroke={1.4}
                className="size-5 shrink-0 text-muted-foreground"
              />
            </CardHeader>
            <CardContent>
              <div className="flex h-56 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-secondary/25 px-6 text-center">
                <p className="text-sm font-medium text-foreground">
                  Recent orders feed
                </p>
                <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                  Wire the admin orders list endpoint here to display live order
                  numbers, customer names, totals, and status controls.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default AdminAnalyticsPanel;
