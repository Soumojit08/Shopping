import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth, useClerk, useUser } from "@clerk/react";
import { WishlistContext } from "@/context/wishlist-context";
import api from "@/lib/axios";

const EMPTY_ITEMS = [];

export const WishlistProvider = ({ children }) => {
  const { isLoaded, isSignedIn, user } = useUser();
  const { getToken } = useAuth();
  const { openSignIn } = useClerk();

  const userId = isSignedIn ? user?.id || "" : "";

  const [state, setState] = useState({
    ownerId: "",
    items: EMPTY_ITEMS,
    error: "",
  });
  const [mutatingId, setMutatingId] = useState(null);

  const getAuthConfig = useCallback(async () => {
    const token = await getToken();
    if (!token) return null;
    return { headers: { Authorization: `Bearer ${token}` } };
  }, [getToken]);

  const applyPayload = useCallback((ownerId, payload) => {
    setState({
      ownerId,
      items: payload?.items || EMPTY_ITEMS,
      error: "",
    });
  }, []);

  useEffect(() => {
    if (!isLoaded || !userId) return;

    let active = true;

    const loadWishlist = async () => {
      try {
        const config = await getAuthConfig();
        if (!config || !active) return;

        const response = await api.get("/wishlist", config);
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
  }, [isLoaded, userId, getAuthConfig, applyPayload]);

  const refreshWishlist = useCallback(async () => {
    if (!userId) return;
    try {
      const config = await getAuthConfig();
      if (!config) return;
      const response = await api.get("/wishlist", config);
      applyPayload(userId, response.data?.data);
    } catch (err) {
      console.error("Failed to refresh wishlist:", err);
    }
  }, [userId, getAuthConfig, applyPayload]);

  const toggleWishlist = useCallback(
    async (productId) => {
      if (!isSignedIn || !userId) {
        openSignIn();
        return { ok: false, requiresAuth: true };
      }

      setMutatingId(`wish:${productId}`);
      try {
        const config = await getAuthConfig();
        if (!config) {
          openSignIn();
          return { ok: false, requiresAuth: true };
        }
        const response = await api.post(
          "/wishlist/toggle",
          { productId },
          config,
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
    [isSignedIn, userId, openSignIn, getAuthConfig, applyPayload],
  );

  const removeFromWishlist = useCallback(
    async (productId) => {
      if (!userId) return;
      setMutatingId(`wish:${productId}`);
      try {
        const config = await getAuthConfig();
        if (!config) return;
        const response = await api.delete(`/wishlist/items/${productId}`, config);
        applyPayload(userId, response.data?.data);
      } catch (err) {
        console.error("Failed to remove wishlist item:", err);
      } finally {
        setMutatingId(null);
      }
    },
    [userId, getAuthConfig, applyPayload],
  );

  const clearWishlist = useCallback(async () => {
    if (!userId) return;
    setMutatingId("clear");
    try {
      const config = await getAuthConfig();
      if (!config) return;
      const response = await api.delete("/wishlist", config);
      applyPayload(userId, response.data?.data);
    } catch (err) {
      console.error("Failed to clear wishlist:", err);
    } finally {
      setMutatingId(null);
    }
  }, [userId, getAuthConfig, applyPayload]);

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
