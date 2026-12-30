import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@clerk/react";
import { IconArrowRight, IconPackage } from "@tabler/icons-react";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import OrderCard from "@/components/orders/OrderCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useUserProfile } from "@/context/user-context";
import api from "@/lib/axios";

const Orders = () => {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const { appUser } = useUserProfile();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);
  const [actionError, setActionError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const loadOrders = useCallback(async () => {
    if (!isLoaded || !isSignedIn) return;
    try {
      const token = await getToken();
      if (!token) {
        setError("Could not verify your sign-in session.");
        return;
      }
      const response = await api.get("/orders", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(response.data?.data || []);
      setError("");
    } catch (err) {
      console.error("Failed to fetch orders:", err);
      setError("Could not load your orders right now.");
    } finally {
      setLoading(false);
    }
  }, [isLoaded, isSignedIn, getToken]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      if (!active) return;
      await loadOrders();
    };
    run();
    return () => {
      active = false;
    };
  }, [loadOrders, retryCount]);

  const handleCancelOrder = async (orderId) => {
    setActionError("");
    setCancellingId(orderId);
    try {
      const token = await getToken();
      if (!token) return;
      const response = await api.patch(
        `/orders/${orderId}/cancel`,
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );
      const updated = response.data?.data;
      if (updated) {
        setOrders((prev) =>
          prev.map((order) => (order.id === updated.id ? updated : order)),
        );
      }
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Could not cancel this order.",
      );
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-4 py-10 sm:px-8 sm:py-14 lg:px-10">
          <div className="mb-8 flex flex-col justify-between gap-4 border-b border-border pb-6 sm:mb-10 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
                Account History & Tracking
              </p>
              <h1 className="mt-2 font-heading text-3xl font-medium tracking-tight text-foreground sm:text-5xl">
                Orders
                {!loading && orders.length > 0 && (
                  <span className="ml-3 text-xl font-normal text-muted-foreground tabular-nums sm:text-2xl">
                    ({orders.length})
                  </span>
                )}
              </h1>
              {appUser?.email && (
                <p className="mt-1.5 text-xs text-muted-foreground">
                  Showing orders for{" "}
                  <span className="font-medium text-foreground">
                    {appUser.email}
                  </span>
                </p>
              )}
            </div>

            <Button
              size="lg"
              nativeButton={false}
              render={<Link to="/shop" />}
              className="w-fit text-xs font-medium tracking-widest uppercase"
            >
              Shop more
              <IconArrowRight stroke={1.5} data-icon="inline-end" />
            </Button>
          </div>

          {actionError && (
            <div className="mb-6 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {actionError}
            </div>
          )}

          {loading ? (
            <div className="space-y-4">
              <Skeleton className="h-72 w-full rounded-3xl" />
              <Skeleton className="h-72 w-full rounded-3xl" />
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-secondary/30 py-20 text-center">
              <p className="text-sm text-muted-foreground">{error}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setLoading(true);
                  setRetryCount((prev) => prev + 1);
                }}
                className="mt-4 text-xs font-medium tracking-widest uppercase"
              >
                Try again
              </Button>
            </div>
          ) : orders.length === 0 ? (
            <div className="mx-auto flex max-w-md flex-col items-center justify-center rounded-3xl border border-border bg-secondary/30 px-6 py-20 text-center">
              <div className="flex size-12 items-center justify-center rounded-full border border-border bg-background text-foreground">
                <IconPackage stroke={1.4} className="size-5" />
              </div>
              <h2 className="mt-6 font-heading text-2xl font-medium tracking-tight text-foreground">
                No orders yet
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Completed purchases and shipment tracking will appear here
                {appUser?.email ? ` for ${appUser.email}` : ""}.
              </p>
              <Button
                size="lg"
                nativeButton={false}
                render={<Link to="/shop" />}
                className="mt-8 px-6 text-xs font-medium tracking-widest uppercase"
              >
                Shop more
                <IconArrowRight stroke={1.5} data-icon="inline-end" />
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  cancelling={cancellingId === order.id}
                  onCancel={handleCancelOrder}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Orders;
