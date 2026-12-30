import { useCallback, useEffect, useMemo, useState } from "react";
import { useClerk, useUser } from "@clerk/react";
import { CartContext } from "@/context/cart-context";
import api from "@/lib/axios";

const EMPTY_ITEMS = [];
const EMPTY_SUMMARY = {
  itemCount: 0,
  subtotal: 0,
  shippingFee: 0,
  freeShippingThreshold: 2000,
  remainingForFreeShipping: 2000,
  total: 0,
  currency: "INR",
};

const buildAuthHeaders = (user) => ({
  "x-clerk-id": user.id,
  "x-clerk-email": user.primaryEmailAddress?.emailAddress || "",
  "x-clerk-name": user.fullName || user.firstName || "",
  "x-clerk-avatar": user.imageUrl || "",
});

export const CartProvider = ({ children }) => {
  const { isLoaded, isSignedIn, user } = useUser();
  const { openSignIn } = useClerk();

  const userId = isSignedIn ? user?.id || "" : "";

  const [state, setState] = useState({
    ownerId: "",
    items: EMPTY_ITEMS,
    summary: EMPTY_SUMMARY,
    error: "",
  });
  const [mutatingId, setMutatingId] = useState(null);

  const authHeaders = useMemo(
    () => (isSignedIn && user ? buildAuthHeaders(user) : null),
    [isSignedIn, user],
  );

  const applyCartPayload = useCallback((ownerId, payload) => {
    setState({
      ownerId,
      items: payload?.items || EMPTY_ITEMS,
      summary: payload?.summary || EMPTY_SUMMARY,
      error: "",
    });
  }, []);

  useEffect(() => {
    if (!isLoaded || !userId || !authHeaders) return;

    let active = true;

    const loadCart = async () => {
      try {
        const response = await api.get("/cart", { headers: authHeaders });
        if (!active) return;
        applyCartPayload(userId, response.data?.data);
      } catch (err) {
        if (!active) return;
        console.error("Failed to load cart:", err);
        setState({
          ownerId: userId,
          items: EMPTY_ITEMS,
          summary: EMPTY_SUMMARY,
          error: "Could not load your bag right now.",
        });
      }
    };

    loadCart();
    return () => {
      active = false;
    };
  }, [isLoaded, userId, authHeaders, applyCartPayload]);

  const refreshCart = useCallback(async () => {
    if (!userId || !authHeaders) return;
    try {
      const response = await api.get("/cart", { headers: authHeaders });
      applyCartPayload(userId, response.data?.data);
    } catch (err) {
      console.error("Failed to refresh cart:", err);
    }
  }, [userId, authHeaders, applyCartPayload]);

  const addToCart = useCallback(
    async ({ productId, size = "M", quantity = 1 }) => {
      if (!isSignedIn || !authHeaders || !userId) {
        openSignIn();
        return { ok: false, requiresAuth: true };
      }

      setMutatingId(`add:${productId}`);
      try {
        const response = await api.post(
          "/cart/items",
          { productId, size, quantity },
          { headers: authHeaders },
        );
        applyCartPayload(userId, response.data?.data);
        return { ok: true };
      } catch (err) {
        console.error("Failed to add item to bag:", err);
        return {
          ok: false,
          message: err.response?.data?.message || "Could not add item to bag.",
        };
      } finally {
        setMutatingId(null);
      }
    },
    [isSignedIn, authHeaders, userId, openSignIn, applyCartPayload],
  );

  const updateItemQuantity = useCallback(
    async (itemId, quantity) => {
      if (!authHeaders || !userId) return;
      setMutatingId(`item:${itemId}`);
      try {
        const response = await api.patch(
          `/cart/items/${itemId}`,
          { quantity },
          { headers: authHeaders },
        );
        applyCartPayload(userId, response.data?.data);
      } catch (err) {
        console.error("Failed to update bag item:", err);
      } finally {
        setMutatingId(null);
      }
    },
    [authHeaders, userId, applyCartPayload],
  );

  const removeItem = useCallback(
    async (itemId) => {
      if (!authHeaders || !userId) return;
      setMutatingId(`item:${itemId}`);
      try {
        const response = await api.delete(`/cart/items/${itemId}`, {
          headers: authHeaders,
        });
        applyCartPayload(userId, response.data?.data);
      } catch (err) {
        console.error("Failed to remove bag item:", err);
      } finally {
        setMutatingId(null);
      }
    },
    [authHeaders, userId, applyCartPayload],
  );

  const clearCart = useCallback(async () => {
    if (!authHeaders || !userId) return;
    setMutatingId("clear");
    try {
      const response = await api.delete("/cart", { headers: authHeaders });
      applyCartPayload(userId, response.data?.data);
    } catch (err) {
      console.error("Failed to clear bag:", err);
    } finally {
      setMutatingId(null);
    }
  }, [authHeaders, userId, applyCartPayload]);

  const value = useMemo(() => {
    const isCurrentUserData = Boolean(userId) && state.ownerId === userId;
    const summary = isCurrentUserData ? state.summary : EMPTY_SUMMARY;

    return {
      items: isCurrentUserData ? state.items : EMPTY_ITEMS,
      summary,
      itemCount: summary.itemCount,
      loading: !isLoaded || (Boolean(userId) && state.ownerId !== userId),
      error: isCurrentUserData ? state.error : "",
      mutatingId,
      isSignedIn: Boolean(isSignedIn),
      refreshCart,
      addToCart,
      updateItemQuantity,
      removeItem,
      clearCart,
    };
  }, [
    userId,
    isLoaded,
    isSignedIn,
    state,
    mutatingId,
    refreshCart,
    addToCart,
    updateItemQuantity,
    removeItem,
    clearCart,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
