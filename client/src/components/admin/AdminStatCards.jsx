import {
  IconArrowUpRight,
  IconCurrencyRupee,
  IconPackage,
  IconShirt,
  IconUsers,
} from "@tabler/icons-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/format";

const formatNumber = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return "—";
  return num.toLocaleString("en-IN");
};

const AdminStatCards = ({ stats, loading }) => {
  const metrics = [
    {
      label: "Revenue",
      value: stats ? formatPrice(stats.totalRevenue) : "—",
      meta: stats
        ? `Avg order ${formatPrice(Math.round(stats.avgOrderValue || 0))}`
        : "Excludes cancelled",
      tag: "Live",
      icon: IconCurrencyRupee,
    },
    {
      label: "Orders",
      value: stats ? formatNumber(stats.totalOrders) : "—",
      meta: "Total placed orders",
      tag: "Live",
      icon: IconPackage,
    },
    {
      label: "Customers",
      value: stats ? formatNumber(stats.totalUsers) : "—",
      meta: stats
        ? `${formatNumber(stats.totalSubscribers)} subscribed`
        : "Synced accounts",
      tag: "Live",
      icon: IconUsers,
    },
    {
      label: "Catalog",
      value: stats ? formatNumber(stats.totalProducts) : "—",
      meta: "Active women-products",
      tag: "Store",
      icon: IconShirt,
    },
  ];

  return (
    <section
      aria-label="Key store metrics"
      className="grid grid-cols-1 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card sm:grid-cols-2 sm:divide-x sm:divide-y-0 xl:grid-cols-4"
    >
      {metrics.map((metric, idx) => {
        const Icon = metric.icon;
        const borderTopMobile = idx >= 2 ? "sm:border-t sm:border-border xl:border-t-0" : "";
        return (
          <div
            key={metric.label}
            className={`group flex flex-col justify-between gap-5 p-5 transition-colors hover:bg-secondary/35 sm:p-6 ${borderTopMobile}`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-medium tracking-widest text-muted-foreground uppercase">
                <Icon stroke={1.5} className="size-4 text-foreground/70" />
                <span>{metric.label}</span>
              </div>
              <span className="inline-flex items-center gap-0.5 rounded-full border border-border bg-background px-2 py-0.5 text-xs font-medium text-muted-foreground">
                {metric.tag}
                <IconArrowUpRight stroke={1.5} className="size-3" />
              </span>
            </div>

            {loading ? (
              <div className="space-y-2">
                <Skeleton className="h-9 w-28" />
                <Skeleton className="h-3 w-32" />
              </div>
            ) : (
              <div className="space-y-1">
                <p className="font-heading text-3xl font-medium tracking-tight text-foreground tabular-nums">
                  {metric.value}
                </p>
                <p className="text-xs text-muted-foreground">{metric.meta}</p>
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
};

export default AdminStatCards;
