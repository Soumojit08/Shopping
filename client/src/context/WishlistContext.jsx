import { useCallback, useEffect, useMemo, useState } from "react";
import { useClerk, useUser } from "@clerk/react";
import { WishlistContext } from "@/context/wishlist-context";
import api from "@/lib/axios";

const EMPTY_ITEMS = [];

const buildAuthHeaders = (user) => ({
  "x-clerk-id": user.id,
  "x-clerk-email": user.primaryEmailAddress?.emailAddress || "",
  "x-clerk-name": user.fullName || user.firstName || "",
  "x-clerk-avatar": user.imageUrl || "",
});

export const WishlistProvider = ({ children }) => {
  const { isLoaded, isSignedIn, user } = useUser();
  const { openSignIn } = useClerk();

  const userId = isSignedIn ? user?.id || "" : "";

  const [state, setState] = useState({
    ownerId: "",
    items: EMPTY_ITEMS,
    error: "",
  });
  const [mutatingId, setMutatingId] = useState(null);

  const authHeaders = useMemo(
    () => (isSignedIn && user ? buildAuthHeaders(user) : null),
    [isSignedIn, user],
  );

  const applyPayload = useCallback((ownerId, payload) => {
    setState({
      ownerId,
      items: payload?.items || EMPTY_ITEMS,
      error: "",
    });
  }, []);

  useEffect(() => {
    if (!isLoaded || !userId || !authHeaders) return;

    let active = true;

    const loadWishlist = async () => {
      try {
        const response = await api.get("/wishlist", { headers: authHeaders });
        if (!active) return;
        applyPayload(userId, response.data?.data);
      } catch (err) {
        if (!active) return;
        console.error("Failed to load wishlist:", err);
        setState({
          ownerId: userId,
          items: EMPTY_ITEMS,
          error: "Could not load your wishlist right now.",
        });
      }
    };

    loadWishlist();
    return () => {
      active = false;
    };
  }, [isLoaded, userId, authHeaders, applyPayload]);

  const refreshWishlist = useCallback(async () => {
    if (!userId || !authHeaders) return;
    try {
      const response = await api.get("/wishlist", { headers: authHeaders });
      applyPayload(userId, response.data?.data);
    } catch (err) {
      console.error("Failed to refresh wishlist:", err);
    }
  }, [userId, authHeaders, applyPayload]);

  const toggleWishlist = useCallback(
    async (productId) => {
      if (!isSignedIn || !authHeaders || !userId) {
        openSignIn();
        return { ok: false, requiresAuth: true };
      }

      setMutatingId(`wish:${productId}`);
      try {
        const response = await api.post(
          "/wishlist/toggle",
          { productId },
          { headers: authHeaders },
        );
        applyPayload(userId, response.data?.data);
        return { ok: true, saved: Boolean(response.data?.saved) };
      } catch (err) {
        console.error("Failed to toggle wishlist:", err);
        return { ok: false };
      } finally {
        setMutatingId(null);
      }
    },
    [isSignedIn, authHeaders, userId, openSignIn, applyPayload],
  );

  const removeFromWishlist = useCallback(
    async (productId) => {
      if (!authHeaders || !userId) return;
      setMutatingId(`wish:${productId}`);
      try {
        const response = await api.delete(`/wishlist/items/${productId}`, {
          headers: authHeaders,
        });
        applyPayload(userId, response.data?.data);
      } catch (err) {
        console.error("Failed to remove wishlist item:", err);
      } finally {
        setMutatingId(null);
      }
    },
    [authHeaders, userId, applyPayload],
  );

  const clearWishlist = useCallback(async () => {
    if (!authHeaders || !userId) return;
    setMutatingId("clear");
    try {
      const response = await api.delete("/wishlist", { headers: authHeaders });
      applyPayload(userId, response.data?.data);
    } catch (err) {
      console.error("Failed to clear wishlist:", err);
    } finally {
      setMutatingId(null);
    }
  }, [authHeaders, userId, applyPayload]);

  const value = useMemo(() => {
    const isCurrentUserData = Boolean(userId) && state.ownerId === userId;
    const items = isCurrentUserData ? state.items : EMPTY_ITEMS;
    const savedIds = new Set(items.map((item) => item.productId));

    return {
      items,
      itemCount: items.length,
      loading: !isLoaded || (Boolean(userId) && state.ownerId !== userId),
      error: isCurrentUserData ? state.error : "",
      mutatingId,
      isSignedIn: Boolean(isSignedIn),
      isWishlisted: (productId) => savedIds.has(Number(productId)),
      refreshWishlist,
      toggleWishlist,
      removeFromWishlist,
      clearWishlist,
    };
  }, [
    userId,
    isLoaded,
    isSignedIn,
    state,
    mutatingId,
    refreshWishlist,
    toggleWishlist,
    removeFromWishlist,
    clearWishlist,
  ]);

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
};
