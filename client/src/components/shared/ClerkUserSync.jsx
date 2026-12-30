import { useEffect, useRef } from "react";
import { useAuth, useUser } from "@clerk/react";
import api from "@/lib/axios";

const ClerkUserSync = () => {
  const { isLoaded, isSignedIn, user } = useUser();
  const { getToken } = useAuth();
  const lastSyncedRef = useRef("");

  useEffect(() => {
    if (!isLoaded) return;

    if (!isSignedIn || !user) {
      lastSyncedRef.current = "";
      return;
    }

    const syncKey = [
      user.id,
      user.primaryEmailAddress?.emailAddress || "",
      user.fullName || user.firstName || "",
      user.primaryPhoneNumber?.phoneNumber || "",
      user.imageUrl || "",
    ].join("|");

    if (lastSyncedRef.current === syncKey) return;

    let active = true;

    const sync = async () => {
      try {
        const token = await getToken();
        if (!token || !active) return;

        await api.post(
          "/users/sync",
          {},
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        if (active) {
          lastSyncedRef.current = syncKey;
        }
      } catch (err) {
        console.error("Failed to sync user:", err);
      }
    };

    sync();

    return () => {
      active = false;
    };
  }, [isLoaded, isSignedIn, user, getToken]);

  return null;
};

export default ClerkUserSync;
