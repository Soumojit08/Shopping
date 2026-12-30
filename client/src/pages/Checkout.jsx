import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@clerk/react";
import { IconArrowLeft, IconShoppingBag } from "@tabler/icons-react";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import AddressSection from "@/components/checkout/AddressSection";
import AddressFormDialog from "@/components/checkout/AddressFormDialog";
import PaymentMethodSection from "@/components/checkout/PaymentMethodSection";
import CheckoutSummary from "@/components/checkout/CheckoutSummary";
import OrderConfirmation from "@/components/checkout/OrderConfirmation";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/context/cart-context";
import api from "@/lib/axios";

const Checkout = () => {
  const { getToken } = useAuth();
  const { items, summary, loading: cartLoading, refreshCart } = useCart();

  const [addresses, setAddresses] = useState([]);
  const [addressesLoading, setAddressesLoading] = useState(true);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [notes, setNotes] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [savingAddress, setSavingAddress] = useState(false);
  const [deletingAddressId, setDeletingAddressId] = useState(null);

  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [confirmation, setConfirmation] = useState(null);

  const getAuthConfig = useCallback(async () => {
    const token = await getToken();
    if (!token) return null;
    return { headers: { Authorization: `Bearer ${token}` } };
  }, [getToken]);

  useEffect(() => {
    let active = true;
    const loadAddresses = async () => {
      try {
        const config = await getAuthConfig();
        if (!config || !active) return;
        const response = await api.get("/addresses", config);
        if (!active) return;
        const list = response.data?.data || [];
        setAddresses(list);
        const preferred = list.find((item) => item.isDefault) || list[0];
        setSelectedAddressId(preferred?.id ?? null);
      } catch (err) {
        console.error("Failed to fetch addresses:", err);
      } finally {
        if (active) setAddressesLoading(false);
      }
    };
    loadAddresses();
    return () => {
      active = false;
    };
  }, [getAuthConfig]);

  const handleOpenAdd = () => {
    setEditingAddress(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (address) => {
    setEditingAddress(address);
    setDialogOpen(true);
  };

  const handleSaveAddress = async (form) => {
    setSavingAddress(true);
    try {
      const config = await getAuthConfig();
      if (!config) return { ok: false, message: "Please sign in again." };

      const response = editingAddress
        ? await api.patch(`/addresses/${editingAddress.id}`, form, config)
        : await api.post("/addresses", form, config);

      const list = response.data?.addresses || [];
      setAddresses(list);
      const savedId = response.data?.data?.id;
      if (savedId) {
        setSelectedAddressId(savedId);
      }
      setDialogOpen(false);
      setEditingAddress(null);
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        message: err.response?.data?.message || "Could not save address.",
      };
    } finally {
      setSavingAddress(false);
    }
  };

  const handleDeleteAddress = async (addressId) => {
    setDeletingAddressId(addressId);
    try {
      const config = await getAuthConfig();
      if (!config) return;
      const response = await api.delete(`/addresses/${addressId}`, config);
      const list = response.data?.addresses || [];
      setAddresses(list);
      if (Number(selectedAddressId) === Number(addressId)) {
        const preferred = list.find((item) => item.isDefault) || list[0];
        setSelectedAddressId(preferred?.id ?? null);
      }
    } catch (err) {
      console.error("Failed to delete address:", err);
    } finally {
      setDeletingAddressId(null);
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      setOrderError("Please select or add a shipping address.");
      return;
    }

    setOrderError("");
    setPlacingOrder(true);
    try {
      const config = await getAuthConfig();
      if (!config) {
        setOrderError("Please sign in again to place your order.");
        return;
      }

      const response = await api.post(
        "/orders",
        {
          addressId: selectedAddressId,
          paymentMethod,
          notes: notes.trim(),
        },
        config,
      );

      setConfirmation(response.data?.data || null);
      await refreshCart();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setOrderError(
        err.response?.data?.message ||
          "Could not place your order right now. Please try again.",
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-8 sm:py-14 lg:px-10">
          {confirmation ? (
            <OrderConfirmation confirmation={confirmation} />
          ) : (
            <>
              <div className="mb-8 flex flex-col justify-between gap-4 border-b border-border pb-6 sm:mb-10 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
                    Order Review
                  </p>
                  <h1 className="mt-2 font-heading text-3xl font-medium tracking-tight text-foreground sm:text-5xl">
                    Checkout
                  </h1>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  nativeButton={false}
                  render={<Link to="/cart" />}
                  className="w-fit text-xs font-medium tracking-widest text-muted-foreground uppercase hover:text-foreground"
                >
                  <IconArrowLeft stroke={1.5} data-icon="inline-start" />
                  Back to bag
                </Button>
              </div>

              {cartLoading ? (
                <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
                  <div className="space-y-6 lg:col-span-8">
                    <Skeleton className="h-56 w-full rounded-3xl" />
                    <Skeleton className="h-56 w-full rounded-3xl" />
                  </div>
                  <div className="lg:col-span-4">
                    <Skeleton className="h-96 w-full rounded-3xl" />
                  </div>
                </div>
              ) : items.length === 0 ? (
                <div className="mx-auto flex max-w-md flex-col items-center justify-center rounded-3xl border border-border bg-secondary/30 px-6 py-20 text-center">
                  <div className="flex size-12 items-center justify-center rounded-full border border-border bg-background text-foreground">
                    <IconShoppingBag stroke={1.4} className="size-5" />
                  </div>
                  <h2 className="mt-6 font-heading text-2xl font-medium tracking-tight">
                    Your bag is empty
                  </h2>
                  <p className="mt-3 text-sm text-muted-foreground">
                    Add garments to your bag before checking out.
                  </p>
                  <Button
                    size="lg"
                    nativeButton={false}
                    render={<Link to="/shop" />}
                    className="mt-8 px-6 text-xs font-medium tracking-widest uppercase"
                  >
                    Explore the archive
                  </Button>
                </div>
              ) : (
                <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
                  <div className="space-y-6 lg:col-span-8">
                    <AddressSection
                      addresses={addresses}
                      loading={addressesLoading}
                      selectedId={selectedAddressId}
                      deletingId={deletingAddressId}
                      onSelect={setSelectedAddressId}
                      onAddNew={handleOpenAdd}
                      onEdit={handleOpenEdit}
                      onDelete={handleDeleteAddress}
                    />
                    <PaymentMethodSection
                      value={paymentMethod}
                      onChange={setPaymentMethod}
                    />
                  </div>

                  <div className="lg:col-span-4">
                    <CheckoutSummary
                      items={items}
                      summary={summary}
                      notes={notes}
                      onNotesChange={setNotes}
                      canPlaceOrder={Boolean(selectedAddressId)}
                      placing={placingOrder}
                      error={orderError}
                      onPlaceOrder={handlePlaceOrder}
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </main>

      <AddressFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initialAddress={editingAddress}
        saving={savingAddress}
        onSave={handleSaveAddress}
      />

      <Footer />
    </div>
  );
};

export default Checkout;
