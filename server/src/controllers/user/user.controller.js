import { fetchAndSyncClerkUser } from "../../middleware/resolveCartUser.js";
import { getOrCreateCart } from "../../utils/cart.js";
import { getUserByClerkId } from "../../utils/user.js";

export const syncUser = async (req, res) => {
  try {
    const { user, created, updated } = await fetchAndSyncClerkUser(
      req.clerkUserId,
    );
    const cart = await getOrCreateCart(user.id);

    return res.status(created ? 201 : 200).json({
      success: true,
      created,
      updated,
      data: {
        user,
        cartId: cart.id,
      },
    });
  } catch (error) {
    console.error("Failed to sync Clerk user:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to sync user",
    });
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    const user = await getUserByClerkId(req.clerkUserId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not synced yet",
      });
    }

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("Failed to fetch current user:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch current user",
    });
  }
};
