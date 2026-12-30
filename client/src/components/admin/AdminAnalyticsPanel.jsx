import {
  IconArrowUpRight,
  IconChartDonut,
  IconFilter,
  IconReceipt,
  IconTag,
} from "@tabler/icons-react";
import AdminRevenueChart from "@/components/admin/AdminRevenueChart";

const statusSlots = [
  { label: "Pending", percent: 0 },
  { label: "Confirmed", percent: 0 },
  { label: "Processing", percent: 0 },
  { label: "Shipped", percent: 0 },
  { label: "Delivered", percent: 0 },
];

const categorySlots = [
  { name: "Jeans", count: "941 pieces" },
  { name: "Sarees", count: "857 pieces" },
  { name: "Tops", count: "805 pieces" },
  { name: "Jackets", count: "690 pieces" },
  { name: "Kurtas", count: "402 pieces" },
];

const funnelSlots = [
  { stage: "Store Visits", note: "Session analytics slot" },
  { stage: "Product Views", note: "PDP impression slot" },
  { stage: "Added to Bag", note: "Cart intent slot" },
  { stage: "Orders Placed", note: "Checkout conversion slot" },
];

const AdminAnalyticsPanel = ({
  stats,
  range,
  onRangeChange,
  detailed = false,
}) => {
  return (
    <div className="space-y-6">
      {/* Main Line Chart + Fulfillment rail */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <AdminRevenueChart
            stats={stats}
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
                Order distribution by stage
              </p>
            </div>
            <IconChartDonut
              stroke={1.4}
              className="size-5 shrink-0 text-muted-foreground"
            />
          </div>

          <div className="flex-1 space-y-4 px-5 py-5">
            {statusSlots.map((item) => (
              <div key={item.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">
                    {item.label}
                  </span>
                  <span className="text-muted-foreground tabular-nums">—</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-foreground transition-all"
                    style={{ width: `${item.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-border px-5 py-3.5 text-xs text-muted-foreground">
            Wire order status counts endpoint to activate progress bars.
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
                Top garment lines ready for sales share metrics
              </p>
            </div>
            <IconTag
              stroke={1.4}
              className="size-5 shrink-0 text-muted-foreground"
            />
          </div>
          <div className="divide-y divide-border">
            {categorySlots.map((cat) => (
              <div
                key={cat.name}
                className="flex items-center justify-between px-5 py-3.5 text-sm transition-colors hover:bg-secondary/35"
              >
                <div>
                  <p className="font-medium text-foreground">{cat.name}</p>
                  <p className="text-xs text-muted-foreground">{cat.count}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  Share slot
                  <IconArrowUpRight stroke={1.5} className="size-3.5" />
                </span>
              </div>
            ))}
          </div>
        </section>

        {detailed ? (
          <section className="rounded-2xl border border-border bg-card">
            <div className="flex items-start justify-between border-b border-border px-5 py-5">
              <div className="space-y-0.5">
                <h2 className="font-heading text-base font-medium tracking-tight text-foreground sm:text-lg">
                  Conversion Funnel
                </h2>
                <p className="text-xs text-muted-foreground">
                  Customer journey stage structure
                </p>
              </div>
              <IconFilter
                stroke={1.4}
                className="size-5 shrink-0 text-muted-foreground"
              />
            </div>
            <div className="divide-y divide-border">
              {funnelSlots.map((item, idx) => (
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
                  <span className="text-xs text-muted-foreground tabular-nums">
                    —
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
                  Latest purchases awaiting fulfillment
                </p>
              </div>
              <IconReceipt
                stroke={1.4}
                className="size-5 shrink-0 text-muted-foreground"
              />
            </div>
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
              <div className="flex size-10 items-center justify-center rounded-full border border-border bg-secondary/40 text-muted-foreground">
                <IconReceipt stroke={1.4} className="size-5" />
              </div>
              <p className="mt-3 text-sm font-medium text-foreground">
                Recent orders feed ready
              </p>
              <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                Connect the admin orders list endpoint here to inspect order
                numbers, customer names, totals, and statuses live.
              </p>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default AdminAnalyticsPanel;
