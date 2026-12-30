import { getOrCreateCart, getOrCreateUserByClerk } from "../utils/cart.js";

/**
 * Resolves the signed-in Clerk user into local Postgres `users` + `carts` rows.
 * Note: Once CLERK_SECRET_KEY is added to server/.env and @clerk/express is
 * installed, replace the header read below with verified getAuth(req).userId.
 */
export const resolveCartUser = async (req, res, next) => {
  try {
    const clerkId =
      typeof req.headers["x-clerk-id"] === "string"
        ? req.headers["x-clerk-id"].trim()
        : "";

    if (!clerkId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required to access cart",
      });
    }

    const email =
      typeof req.headers["x-clerk-email"] === "string"
        ? req.headers["x-clerk-email"].trim()
        : "";
    const fullName =
      typeof req.headers["x-clerk-name"] === "string"
        ? req.headers["x-clerk-name"].trim()
        : "";
    const avatarUrl =
      typeof req.headers["x-clerk-avatar"] === "string"
        ? req.headers["x-clerk-avatar"].trim()
        : "";

    const user = await getOrCreateUserByClerk({
      clerkId,
      email,
      fullName,
      avatarUrl,
    });
    const cart = await getOrCreateCart(user.id);

    req.appUser = user;
    req.userCart = cart;
    return next();
  } catch (error) {
    console.error("Failed to resolve cart user:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to resolve user cart",
    });
  }
};
