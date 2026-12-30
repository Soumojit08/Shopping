import { useMemo, useState } from "react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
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

// Preview series structured for easy replacement with live DB time-series API data.
const SERIES_BY_RANGE = {
  "7d": [
    { label: "Mon", revenue: 1200, target: 1600, orders: 2 },
    { label: "Tue", revenue: 2150, target: 1900, orders: 4 },
    { label: "Wed", revenue: 1840, target: 2100, orders: 3 },
    { label: "Thu", revenue: 3280, target: 2400, orders: 5 },
    { label: "Fri", revenue: 2890, target: 2600, orders: 5 },
    { label: "Sat", revenue: 4120, target: 3100, orders: 7 },
    { label: "Sun", revenue: 3650, target: 3300, orders: 6 },
  ],
  "30d": [
    { label: "Wk 1", revenue: 8400, target: 9000, orders: 12 },
    { label: "Wk 2", revenue: 11200, target: 10500, orders: 16 },
    { label: "Wk 3", revenue: 9850, target: 11800, orders: 14 },
    { label: "Wk 4", revenue: 14900, target: 13200, orders: 21 },
  ],
  "90d": [
    { label: "Oct", revenue: 32400, target: 30000, orders: 44 },
    { label: "Nov", revenue: 41800, target: 38000, orders: 58 },
    { label: "Dec", revenue: 51200, target: 46000, orders: 71 },
  ],
};

const chartConfig = {
  revenue: {
    label: "Revenue",
    color: "var(--chart-2)",
  },
  target: {
    label: "Target",
    color: "var(--muted-foreground)",
  },
  orders: {
    label: "Orders",
    color: "var(--chart-3)",
  },
};

const AdminRevenueChart = ({ stats, range: controlledRange, onRangeChange }) => {
  const [internalRange, setInternalRange] = useState("7d");
  const [metric, setMetric] = useState("revenue");

  const activeRange = controlledRange || internalRange;
  const setRange = onRangeChange || setInternalRange;

  const data = useMemo(() => SERIES_BY_RANGE[activeRange] || SERIES_BY_RANGE["7d"], [activeRange]);

  const headline = useMemo(() => {
    if (metric === "orders") {
      return stats ? stats.totalOrders.toLocaleString("en-IN") : "—";
    }
    return stats ? formatPrice(stats.totalRevenue) : "—";
  }, [metric, stats]);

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
              variant="outline"
              className="text-xs font-medium tracking-wider uppercase"
            >
              Preview series
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            Current total:{" "}
            <span className="font-medium text-foreground tabular-nums">
              {headline}
            </span>{" "}
            · Connect daily aggregation endpoint when ready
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
        <ChartContainer config={chartConfig} className="h-72 w-full aspect-auto">
          <LineChart
            accessibilityLayer
            data={data}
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
              className="text-xs"
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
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
              <>
                <Line
                  dataKey="target"
                  type="monotone"
                  stroke="var(--color-target)"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  dot={false}
                  activeDot={{ r: 3 }}
                />
                <Line
                  dataKey="revenue"
                  type="monotone"
                  stroke="var(--color-revenue)"
                  strokeWidth={2.25}
                  dot={{ r: 3, fill: "var(--color-revenue)", strokeWidth: 0 }}
                  activeDot={{ r: 5 }}
                />
              </>
            ) : (
              <Line
                dataKey="orders"
                type="monotone"
                stroke="var(--color-orders)"
                strokeWidth={2.25}
                dot={{ r: 3, fill: "var(--color-orders)", strokeWidth: 0 }}
                activeDot={{ r: 5 }}
              />
            )}
          </LineChart>
        </ChartContainer>

        {/* Clean inline legend */}
        <div className="mt-3 flex flex-wrap items-center gap-5 px-2 text-xs text-muted-foreground">
          {metric === "revenue" ? (
            <>
              <span className="inline-flex items-center gap-2">
                <span className="h-0.5 w-4 rounded-full bg-chart-2" />
                Revenue
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-0 w-4 border-t border-dashed border-muted-foreground" />
                Target baseline
              </span>
            </>
          ) : (
            <span className="inline-flex items-center gap-2">
              <span className="h-0.5 w-4 rounded-full bg-chart-3" />
              Orders placed
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminRevenueChart;
