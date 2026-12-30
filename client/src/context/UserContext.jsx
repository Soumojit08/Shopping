import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth, useUser } from "@clerk/react";
import { UserContext } from "@/context/user-context";
import api from "@/lib/axios";

export const UserProvider = ({ children }) => {
  const { isLoaded, isSignedIn, user } = useUser();
  const { getToken } = useAuth();
  const lastSyncedRef = useRef("");

  const clerkUserId = isSignedIn ? user?.id || "" : "";
  const syncKey = useMemo(() => {
    if (!clerkUserId || !user) return "";
    return [
      user.id,
      user.primaryEmailAddress?.emailAddress || "",
      user.fullName || user.firstName || "",
      user.primaryPhoneNumber?.phoneNumber || "",
      user.imageUrl || "",
    ].join("|");
  }, [clerkUserId, user]);

  const [state, setState] = useState({
    ownerId: "",
    appUser: null,
    error: "",
  });

  useEffect(() => {
    if (!isLoaded) return;

    if (!clerkUserId || !syncKey) {
      lastSyncedRef.current = "";
      return;
    }

    if (lastSyncedRef.current === syncKey) return;

    let active = true;

    const sync = async () => {
      try {
        const token = await getToken();
        if (!token || !active) return;

        const response = await api.post(
          "/users/sync",
          {},
          { headers: { Authorization: `Bearer ${token}` } },
        );

        if (!active) return;
        lastSyncedRef.current = syncKey;
        setState({
          ownerId: clerkUserId,
          appUser: response.data?.data?.user || null,
          error: "",
        });
      } catch (err) {
        if (!active) return;
        console.error("Failed to sync user:", err);
        setState({
          ownerId: clerkUserId,
          appUser: null,
          error: "Could not load your account profile.",
        });
      }
    };

    sync();

    return () => {
      active = false;
    };
  }, [isLoaded, clerkUserId, syncKey, getToken]);

  const refreshUser = useCallback(async () => {
    if (!clerkUserId) return null;
    try {
      const token = await getToken();
      if (!token) return null;

      const response = await api.get("/users/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const fetched = response.data?.data || null;
      setState({
        ownerId: clerkUserId,
        appUser: fetched,
        error: "",
      });
      return fetched;
    } catch (err) {
      console.error("Failed to refresh user profile:", err);
      return null;
    }
  }, [clerkUserId, getToken]);

  const value = useMemo(() => {
    const isCurrentOwner =
      Boolean(clerkUserId) && state.ownerId === clerkUserId;
    const appUser = isCurrentOwner ? state.appUser : null;
    const role = appUser?.role || null;

    return {
      appUser,
      role,
      isAdmin: role === "admin",
      loading:
        !isLoaded || (Boolean(clerkUserId) && state.ownerId !== clerkUserId),
      error: isCurrentOwner ? state.error : "",
      refreshUser,
    };
  }, [clerkUserId, isLoaded, state, refreshUser]);

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};
