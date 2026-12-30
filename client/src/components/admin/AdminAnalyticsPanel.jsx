import {
  IconArrowUpRight,
  IconChartDonut,
  IconFilter,
  IconReceipt,
  IconTag,
} from "@tabler/icons-react";
import AdminRevenueChart from "@/components/admin/AdminRevenueChart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/format";

const formatShortDate = (value) => {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
};

const AdminAnalyticsPanel = ({
  analytics,
  loading = false,
  range,
  onRangeChange,
  onOpenOrders,
  detailed = false,
}) => {
  const stats = analytics?.stats || null;
  const series = analytics?.series || [];
  const statusBreakdown = analytics?.statusBreakdown || [];
  const topCategories = analytics?.topCategories || [];
  const recentOrders = analytics?.recentOrders || [];
  const funnel = analytics?.funnel || [];

  return (
    <div className="space-y-6">
      {/* Main Line Chart + Fulfillment rail */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <AdminRevenueChart
            series={series}
            stats={stats}
            loading={loading}
            range={range}
            onRangeChange={onRangeChange}
          />
        </div>

        <section className="flex flex-col justify-between rounded-2xl border border-border bg-card">
          <div className="flex items-start justify-between border-b border-border px-5 py-5">
            <div className="space-y-0.5">
              <h2 className="font-heading text-base font-medium tracking-tight text-foreground sm:text-lg">
                Fulfillment Pipeline
              </h2>
              <p className="text-xs text-muted-foreground">
                Live order distribution by stage
              </p>
            </div>
            <IconChartDonut
              stroke={1.4}
              className="size-5 shrink-0 text-muted-foreground"
            />
          </div>

          <div className="flex-1 space-y-3.5 px-5 py-5">
            {loading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <div key={idx} className="space-y-1.5">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-1.5 w-full rounded-full" />
                </div>
              ))
            ) : statusBreakdown.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No order data available yet.
              </p>
            ) : (
              statusBreakdown.map((item) => (
                <div key={item.status} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-foreground capitalize">
                      {item.status}
                    </span>
                    <span className="text-muted-foreground tabular-nums">
                      {item.count} ({item.percent}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-foreground transition-all"
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="border-t border-border px-5 py-3 text-xs text-muted-foreground">
            {stats
              ? `${stats.totalOrders.toLocaleString("en-IN")} total orders tracked`
              : "Syncing order stages…"}
          </div>
        </section>
      </div>

      {/* Lower balanced row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card">
          <div className="flex items-start justify-between border-b border-border px-5 py-5">
            <div className="space-y-0.5">
              <h2 className="font-heading text-base font-medium tracking-tight text-foreground sm:text-lg">
                Catalog Highlights
              </h2>
              <p className="text-xs text-muted-foreground">
                Top categories by catalog share and live sales
              </p>
            </div>
            <IconTag
              stroke={1.4}
              className="size-5 shrink-0 text-muted-foreground"
            />
          </div>
          <div className="divide-y divide-border">
            {loading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <div key={idx} className="px-5 py-3.5">
                  <Skeleton className="h-5 w-full" />
                </div>
              ))
            ) : topCategories.length === 0 ? (
              <p className="px-5 py-8 text-center text-xs text-muted-foreground">
                No category data found.
              </p>
            ) : (
              topCategories.map((cat) => (
                <div
                  key={cat.name}
                  className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm transition-colors hover:bg-secondary/35"
                >
                  <div>
                    <p className="font-medium text-foreground">{cat.name}</p>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {cat.productCount.toLocaleString("en-IN")} pieces ·{" "}
                      {cat.sharePercent}% of catalog
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-medium text-foreground tabular-nums">
                      {cat.unitsSold > 0
                        ? formatPrice(cat.salesRevenue)
                        : "0 sold"}
                    </p>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {cat.unitsSold} units
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {detailed ? (
          <section className="rounded-2xl border border-border bg-card">
            <div className="flex items-start justify-between border-b border-border px-5 py-5">
              <div className="space-y-0.5">
                <h2 className="font-heading text-base font-medium tracking-tight text-foreground sm:text-lg">
                  Customer Funnel
                </h2>
                <p className="text-xs text-muted-foreground">
                  Live user activity across account, wishlist, bag, and orders
                </p>
              </div>
              <IconFilter
                stroke={1.4}
                className="size-5 shrink-0 text-muted-foreground"
              />
            </div>
            <div className="divide-y divide-border">
              {loading
                ? Array.from({ length: 4 }).map((_, idx) => (
                    <div key={idx} className="px-5 py-3.5">
                      <Skeleton className="h-6 w-full" />
                    </div>
                  ))
                : funnel.map((item, idx) => (
                    <div
                      key={item.stage}
                      className="flex items-center justify-between px-5 py-3.5 transition-colors hover:bg-secondary/35"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-border text-xs font-medium text-muted-foreground tabular-nums">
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
                      <span className="font-heading text-base font-medium text-foreground tabular-nums">
                        {Number(item.count || 0).toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))}
            </div>
          </section>
        ) : (
          <section className="flex flex-col rounded-2xl border border-border bg-card">
            <div className="flex items-start justify-between border-b border-border px-5 py-5">
              <div className="space-y-0.5">
                <h2 className="font-heading text-base font-medium tracking-tight text-foreground sm:text-lg">
                  Recent Orders
                </h2>
                <p className="text-xs text-muted-foreground">
                  Latest purchases placed on SPITTY
                </p>
              </div>
              {onOpenOrders && (
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={onOpenOrders}
                  className="text-xs font-medium tracking-wider uppercase"
                >
                  View all
                  <IconArrowUpRight stroke={1.5} data-icon="inline-end" />
                </Button>
              )}
            </div>

            {loading ? (
              <div className="space-y-3 p-5">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <Skeleton key={idx} className="h-9 w-full" />
                ))}
              </div>
            ) : recentOrders.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
                <div className="flex size-10 items-center justify-center rounded-full border border-border bg-secondary/40 text-muted-foreground">
                  <IconReceipt stroke={1.4} className="size-5" />
                </div>
                <p className="mt-3 text-sm font-medium text-foreground">
                  No orders yet
                </p>
                <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                  New orders will appear here automatically after checkout.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {recentOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm transition-colors hover:bg-secondary/35"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-mono text-xs font-medium text-foreground">
                        {order.orderNumber}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {order.customerName || order.customerEmail || "Customer"}{" "}
                        · {formatShortDate(order.createdAt)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2.5">
                      <Badge
                        variant="outline"
                        className="text-xs font-normal capitalize"
                      >
                        {order.status}
                      </Badge>
                      <span className="text-xs font-medium text-foreground tabular-nums">
                        {formatPrice(order.totalAmount)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};

export default AdminAnalyticsPanel;
