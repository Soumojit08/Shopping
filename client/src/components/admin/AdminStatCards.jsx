import {
  IconCurrencyRupee,
  IconMail,
  IconPackage,
  IconShirt,
  IconUsers,
} from "@tabler/icons-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/format";

const formatNumber = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return "—";
  return num.toLocaleString("en-IN");
};

const AdminStatCards = ({ stats, loading }) => {
  const cards = [
    {
      label: "Total Revenue",
      value: stats ? formatPrice(stats.totalRevenue) : "—",
      hint: "Excludes cancelled orders",
      icon: IconCurrencyRupee,
    },
    {
      label: "Orders",
      value: stats ? formatNumber(stats.totalOrders) : "—",
      hint: "All placed orders",
      icon: IconPackage,
    },
    {
      label: "Customers",
      value: stats ? formatNumber(stats.totalUsers) : "—",
      hint: "Synced user accounts",
      icon: IconUsers,
    },
    {
      label: "Catalog Pieces",
      value: stats ? formatNumber(stats.totalProducts) : "—",
      hint: stats
        ? `${formatNumber(stats.totalSubscribers)} newsletter subscribers`
        : "Active storefront catalog",
      icon: IconShirt,
    },
  ];

  return (
    <section
      aria-label="Key store metrics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.label} className="rounded-2xl border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
                {card.label}
              </CardTitle>
              <div className="flex size-8 items-center justify-center rounded-full border border-border bg-secondary/50 text-foreground">
                <Icon stroke={1.5} className="size-4" />
              </div>
            </CardHeader>
            <CardContent className="space-y-1">
              {loading ? (
                <>
                  <Skeleton className="h-8 w-28" />
                  <Skeleton className="h-3 w-36" />
                </>
              ) : (
                <>
                  <p className="font-heading text-2xl font-medium tracking-tight text-foreground tabular-nums sm:text-3xl">
                    {card.value}
                  </p>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    {card.label === "Catalog Pieces" && (
                      <IconMail stroke={1.5} className="size-3.5 shrink-0" />
                    )}
                    <span>{card.hint}</span>
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        );
      })}
    </section>
  );
};

export default AdminStatCards;
