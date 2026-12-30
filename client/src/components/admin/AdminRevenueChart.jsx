import { useMemo, useState } from "react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/format";

const RANGE_OPTIONS = [
  { key: "7d", label: "7D" },
  { key: "30d", label: "30D" },
  { key: "90d", label: "90D" },
];

const METRIC_OPTIONS = [
  { key: "revenue", label: "Revenue" },
  { key: "orders", label: "Orders" },
];

const chartConfig = {
  revenue: {
    label: "Revenue",
    color: "var(--chart-2)",
  },
  orders: {
    label: "Orders",
    color: "var(--chart-3)",
  },
};

const AdminRevenueChart = ({
  series = [],
  stats,
  loading = false,
  range: controlledRange,
  onRangeChange,
}) => {
  const [internalRange, setInternalRange] = useState("7d");
  const [metric, setMetric] = useState("revenue");

  const activeRange = controlledRange || internalRange;
  const setRange = onRangeChange || setInternalRange;

  const periodTotal = useMemo(() => {
    if (metric === "orders") {
      return series.reduce((sum, pt) => sum + Number(pt.orders || 0), 0);
    }
    return series.reduce((sum, pt) => sum + Number(pt.revenue || 0), 0);
  }, [metric, series]);

  const headline = useMemo(() => {
    if (metric === "orders") {
      return periodTotal.toLocaleString("en-IN");
    }
    return formatPrice(periodTotal);
  }, [metric, periodTotal]);

  const allTimeLabel =
    metric === "orders"
      ? stats
        ? stats.totalOrders.toLocaleString("en-IN")
        : "—"
      : stats
        ? formatPrice(stats.totalRevenue)
        : "—";

  return (
    <div className="flex flex-col rounded-2xl border border-border bg-card">
      {/* Header row */}
      <div className="flex flex-col gap-4 border-b border-border px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-heading text-base font-medium tracking-tight text-foreground sm:text-lg">
              {metric === "revenue" ? "Revenue Performance" : "Order Velocity"}
            </h2>
            <Badge
              variant="secondary"
              className="text-xs font-medium tracking-wider uppercase"
            >
              Live
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            Last {activeRange.toUpperCase()}:{" "}
            <span className="font-medium text-foreground tabular-nums">
              {loading ? "…" : headline}
            </span>{" "}
            · All-time:{" "}
            <span className="font-medium text-foreground tabular-nums">
              {allTimeLabel}
            </span>
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-border bg-secondary/40 p-0.5">
            {METRIC_OPTIONS.map((opt) => (
              <Button
                key={opt.key}
                type="button"
                variant={metric === opt.key ? "secondary" : "ghost"}
                size="xs"
                onClick={() => setMetric(opt.key)}
                className={
                  metric === opt.key
                    ? "rounded-md bg-background text-xs font-medium text-foreground shadow-none"
                    : "rounded-md text-xs font-medium text-muted-foreground shadow-none hover:text-foreground"
                }
              >
                {opt.label}
              </Button>
            ))}
          </div>

          <div className="inline-flex rounded-lg border border-border bg-secondary/40 p-0.5">
            {RANGE_OPTIONS.map((opt) => (
              <Button
                key={opt.key}
                type="button"
                variant={activeRange === opt.key ? "secondary" : "ghost"}
                size="xs"
                onClick={() => setRange(opt.key)}
                className={
                  activeRange === opt.key
                    ? "rounded-md bg-background text-xs font-medium text-foreground shadow-none"
                    : "rounded-md text-xs font-medium text-muted-foreground shadow-none hover:text-foreground"
                }
              >
                {opt.label}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Line chart */}
      <div className="px-3 pt-5 pb-4 sm:px-5">
        {loading ? (
          <Skeleton className="h-72 w-full rounded-xl" />
        ) : (
          <ChartContainer config={chartConfig} className="aspect-auto h-72 w-full">
            <LineChart
              accessibilityLayer
              data={series}
              margin={{ left: 8, right: 16, top: 8, bottom: 4 }}
            >
              <CartesianGrid
                vertical={false}
                strokeDasharray="3 3"
                className="stroke-border/60"
              />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tickMargin={10}
                minTickGap={16}
                className="text-xs"
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                allowDecimals={metric === "revenue"}
                width={metric === "revenue" ? 56 : 36}
                tickFormatter={(val) =>
                  metric === "revenue"
                    ? `₹${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`
                    : `${val}`
                }
              />
              <ChartTooltip
                cursor={{ stroke: "var(--border)", strokeWidth: 1 }}
                content={
                  <ChartTooltipContent
                    indicator="line"
                    className="shadow-none ring-1 ring-border"
                    formatter={(value, name) => (
                      <div className="flex flex-1 items-center justify-between gap-4">
                        <span className="text-muted-foreground capitalize">
                          {chartConfig[name]?.label || name}
                        </span>
                        <span className="font-mono font-medium text-foreground tabular-nums">
                          {name === "orders"
                            ? Number(value).toLocaleString("en-IN")
                            : formatPrice(value)}
                        </span>
                      </div>
                    )}
                  />
                }
              />
              {metric === "revenue" ? (
                <Line
                  dataKey="revenue"
                  type="monotone"
                  stroke="var(--color-revenue)"
                  strokeWidth={2.25}
                  dot={activeRange === "7d" ? { r: 3, fill: "var(--color-revenue)", strokeWidth: 0 } : false}
                  activeDot={{ r: 5 }}
                />
              ) : (
                <Line
                  dataKey="orders"
                  type="monotone"
                  stroke="var(--color-orders)"
                  strokeWidth={2.25}
                  dot={activeRange === "7d" ? { r: 3, fill: "var(--color-orders)", strokeWidth: 0 } : false}
                  activeDot={{ r: 5 }}
                />
              )}
            </LineChart>
          </ChartContainer>
        )}

        {/* Clean inline legend */}
        <div className="mt-3 flex flex-wrap items-center gap-5 px-2 text-xs text-muted-foreground">
          {metric === "revenue" ? (
            <span className="inline-flex items-center gap-2">
              <span className="h-0.5 w-4 rounded-full bg-chart-2" />
              Daily revenue (non-cancelled)
            </span>
          ) : (
            <span className="inline-flex items-center gap-2">
              <span className="h-0.5 w-4 rounded-full bg-chart-3" />
              Daily orders placed
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminRevenueChart;
