import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@clerk/react";
import {
  IconChevronLeft,
  IconChevronRight,
  IconEye,
  IconSearch,
} from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import api from "@/lib/axios";
import { formatPrice, normalizeImageUrl } from "@/lib/format";

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
];

const PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded"];

const formatDate = (value) => {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const AdminOrdersPanel = ({ onOrdersChange }) => {
  const { getToken } = useAuth();
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 1,
  });
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [error, setError] = useState("");

  const fetchOrders = useCallback(async () => {
    const token = await getToken();
    if (!token) return null;

    const params = { page, limit: 15 };
    if (statusFilter !== "all") params.status = statusFilter;
    if (searchQuery) params.search = searchQuery;

    const response = await api.get("/admin/orders", {
      params,
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  }, [getToken, page, statusFilter, searchQuery]);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const result = await fetchOrders();
        if (!active || !result) return;
        setOrders(result.data || []);
        setPagination(
          result.pagination || { page: 1, total: 0, totalPages: 1 },
        );
        setError("");
      } catch (err) {
        if (!active) return;
        console.error("Failed to fetch admin orders:", err);
        setError("Could not load orders right now.");
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [fetchOrders]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setPage(1);
    setSearchQuery(searchInput.trim());
  };

  const handleStatusFilter = (value) => {
    setLoading(true);
    setPage(1);
    setStatusFilter(value);
  };

  const handleUpdateOrder = async (orderId, payload) => {
    setUpdatingId(orderId);
    try {
      const token = await getToken();
      if (!token) return;
      const response = await api.patch(
        `/admin/orders/${orderId}/status`,
        payload,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      const updated = response.data?.data;
      if (updated) {
        setOrders((prev) =>
          prev.map((row) => (row.id === orderId ? updated : row)),
        );
        setSelectedOrder((prev) => (prev?.id === orderId ? updated : prev));
        if (onOrdersChange) onOrdersChange();
      }
      setError("");
    } catch (err) {
      console.error("Failed to update order:", err);
      setError(err.response?.data?.message || "Failed to update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-border px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-heading text-base font-medium tracking-tight text-foreground">
            Orders
          </h2>
          <Badge variant="secondary" className="text-xs tabular-nums">
            {pagination.total.toLocaleString("en-IN")}
          </Badge>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-64">
            <IconSearch
              stroke={1.5}
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Order #, name, or email"
              aria-label="Search orders"
              className="h-9 bg-background pl-9 text-xs shadow-none"
            />
          </form>

          <select
            value={statusFilter}
            onChange={(e) => handleStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="h-9 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground capitalize outline-none focus:border-ring"
          >
            <option value="all">All statuses</option>
            {ORDER_STATUSES.map((status) => (
              <option key={status} value={status} className="capitalize">
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="border-b border-destructive/20 bg-destructive/10 px-5 py-2.5 text-xs text-destructive">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-secondary/30 hover:bg-secondary/30">
              <TableHead className="px-5 text-xs font-medium tracking-widest uppercase">
                Order #
              </TableHead>
              <TableHead className="text-xs font-medium tracking-widest uppercase">
                Customer
              </TableHead>
              <TableHead className="text-xs font-medium tracking-widest uppercase">
                Items
              </TableHead>
              <TableHead className="text-xs font-medium tracking-widest uppercase">
                Total
              </TableHead>
              <TableHead className="text-xs font-medium tracking-widest uppercase">
                Payment
              </TableHead>
              <TableHead className="text-xs font-medium tracking-widest uppercase">
                Status
              </TableHead>
              <TableHead className="text-xs font-medium tracking-widest uppercase">
                Date
              </TableHead>
              <TableHead className="px-5 text-right text-xs font-medium tracking-widest uppercase">
                View
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 4 }).map((_, idx) => (
                <TableRow key={idx}>
                  <TableCell colSpan={8} className="px-5 py-4">
                    <Skeleton className="h-5 w-full" />
                  </TableCell>
                </TableRow>
              ))
            ) : orders.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={8}
                  className="px-6 py-16 text-center text-sm text-muted-foreground"
                >
                  No orders matched your current filters.
                </TableCell>
              </TableRow>
            ) : (
              orders.map((order) => {
                const isBusy = updatingId === order.id;
                return (
                  <TableRow key={order.id} className="hover:bg-secondary/25">
                    <TableCell className="px-5 font-mono text-xs font-medium text-foreground">
                      {order.orderNumber}
                    </TableCell>
                    <TableCell>
                      <div className="min-w-36 leading-tight">
                        <p className="truncate text-sm font-medium text-foreground">
                          {order.customerName ||
                            order.shippingAddressSnapshot?.recipientName ||
                            "Customer"}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {order.customerEmail || "—"}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm tabular-nums">
                      {order.itemCount || 0}
                    </TableCell>
                    <TableCell className="text-sm font-medium tabular-nums">
                      {formatPrice(order.totalAmount)}
                    </TableCell>
                    <TableCell>
                      <select
                        value={order.paymentStatus}
                        disabled={isBusy}
                        onChange={(e) =>
                          handleUpdateOrder(order.id, {
                            paymentStatus: e.target.value,
                          })
                        }
                        aria-label={`Payment status for ${order.orderNumber}`}
                        className="h-8 rounded-md border border-border bg-background px-2 text-xs font-medium text-foreground capitalize outline-none focus:border-ring disabled:opacity-50"
                      >
                        {PAYMENT_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </TableCell>
                    <TableCell>
                      <select
                        value={order.status}
                        disabled={isBusy}
                        onChange={(e) =>
                          handleUpdateOrder(order.id, {
                            status: e.target.value,
                          })
                        }
                        aria-label={`Fulfillment status for ${order.orderNumber}`}
                        className="h-8 rounded-md border border-border bg-background px-2 text-xs font-medium text-foreground capitalize outline-none focus:border-ring disabled:opacity-50"
                      >
                        {ORDER_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </TableCell>
                    <TableCell className="text-xs whitespace-nowrap text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </TableCell>
                    <TableCell className="px-5 text-right">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`View ${order.orderNumber}`}
                        onClick={() => setSelectedOrder(order)}
                      >
                        <IconEye stroke={1.5} className="size-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-border px-5 py-3 text-xs text-muted-foreground">
          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              disabled={page <= 1 || loading}
              onClick={() => {
                setLoading(true);
                setPage((p) => Math.max(1, p - 1));
              }}
              aria-label="Previous page"
              className="shadow-none"
            >
              <IconChevronLeft stroke={1.5} className="size-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              disabled={page >= pagination.totalPages || loading}
              onClick={() => {
                setLoading(true);
                setPage((p) => Math.min(pagination.totalPages, p + 1));
              }}
              aria-label="Next page"
              className="shadow-none"
            >
              <IconChevronRight stroke={1.5} className="size-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Order detail modal */}
      <Dialog
        open={Boolean(selectedOrder)}
        onOpenChange={(open) => {
          if (!open) setSelectedOrder(null);
        }}
      >
        <DialogContent className="max-w-lg rounded-2xl border border-border bg-background shadow-none">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg font-medium">
              {selectedOrder?.orderNumber}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Placed on {formatDate(selectedOrder?.createdAt)} ·{" "}
              <span className="capitalize">{selectedOrder?.paymentMethod}</span>
            </DialogDescription>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-4 text-sm">
              <div className="rounded-xl border border-border bg-secondary/25 p-3.5 text-xs">
                <p className="font-medium text-foreground">
                  {selectedOrder.shippingAddressSnapshot?.recipientName}
                </p>
                <p className="mt-0.5 text-muted-foreground">
                  {selectedOrder.shippingAddressSnapshot?.line1}
                  {selectedOrder.shippingAddressSnapshot?.line2
                    ? `, ${selectedOrder.shippingAddressSnapshot.line2}`
                    : ""}
                  , {selectedOrder.shippingAddressSnapshot?.city},{" "}
                  {selectedOrder.shippingAddressSnapshot?.state}{" "}
                  {selectedOrder.shippingAddressSnapshot?.postalCode}
                </p>
                <p className="mt-0.5 text-muted-foreground">
                  {selectedOrder.shippingAddressSnapshot?.phone}
                </p>
              </div>

              <div className="divide-y divide-border rounded-xl border border-border">
                {(selectedOrder.items || []).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 p-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {item.productImg ? (
                        <img
                          src={normalizeImageUrl(item.productImg)}
                          alt={item.productName}
                          className="size-12 shrink-0 rounded-lg border border-border object-cover"
                        />
                      ) : (
                        <div className="size-12 shrink-0 rounded-lg border border-border bg-secondary" />
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-foreground">
                          {item.productName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Size {item.size} · Qty {item.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-xs font-medium tabular-nums">
                      {formatPrice(item.lineTotal)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between border-t border-border pt-3 text-sm font-medium">
                <span>Total</span>
                <span className="tabular-nums">
                  {formatPrice(selectedOrder.totalAmount)}
                </span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default AdminOrdersPanel;
