import { clerkClient, getAuth } from "@clerk/express";
import { getOrCreateCart } from "../utils/cart.js";
import { getUserByClerkId, syncClerkUser } from "../utils/user.js";

const extractClerkProfile = (clerkUser) => {
  const primaryEmail =
    clerkUser.emailAddresses?.find(
      (entry) => entry.id === clerkUser.primaryEmailAddressId,
    )?.emailAddress ||
    clerkUser.emailAddresses?.[0]?.emailAddress ||
    "";

  const primaryPhone =
    clerkUser.phoneNumbers?.find(
      (entry) => entry.id === clerkUser.primaryPhoneNumberId,
    )?.phoneNumber ||
    clerkUser.phoneNumbers?.[0]?.phoneNumber ||
    "";

  const fullName =
    [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") ||
    clerkUser.username ||
    "";

  return {
    clerkId: clerkUser.id,
    email: primaryEmail,
    fullName,
    phone: primaryPhone,
    avatarUrl: clerkUser.imageUrl || "",
  };
};

export const fetchAndSyncClerkUser = async (clerkId) => {
  const clerkUser = await clerkClient.users.getUser(clerkId);
  const profile = extractClerkProfile(clerkUser);
  return syncClerkUser(profile);
};

export const requireClerkAuth = (req, res, next) => {
  const auth = getAuth(req);
  if (!auth?.userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  req.clerkUserId = auth.userId;
  return next();
};

export const resolveCartUser = async (req, res, next) => {
  try {
    const auth = getAuth(req);
    if (!auth?.userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    let user = await getUserByClerkId(auth.userId);
    if (!user) {
      const synced = await fetchAndSyncClerkUser(auth.userId);
      user = synced.user;
    }

    const cart = await getOrCreateCart(user.id);

    req.clerkUserId = auth.userId;
    req.appUser = user;
    req.userCart = cart;
    return next();
  } catch (error) {
    console.error("Failed to resolve authenticated user:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to verify user session",
    });
  }
};

export const requireAdmin = async (req, res, next) => {
  try {
    const auth = getAuth(req);
    if (!auth?.userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    let user = await getUserByClerkId(auth.userId);
    if (!user) {
      const synced = await fetchAndSyncClerkUser(auth.userId);
      user = synced.user;
    }

    if (user?.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin access required",
      });
    }

    req.clerkUserId = auth.userId;
    req.appUser = user;
    return next();
  } catch (error) {
    console.error("Failed to verify admin role:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to verify admin access",
    });
  }
};
