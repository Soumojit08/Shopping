import { verifyWebhook } from "@clerk/express/webhooks";
import { getOrCreateCart } from "../../utils/cart.js";
import { deleteUserByClerkId, syncClerkUser } from "../../utils/user.js";

const extractWebhookUserProfile = (data = {}) => {
  const email =
    data.email_addresses?.find(
      (entry) => entry.id === data.primary_email_address_id,
    )?.email_address ||
    data.email_addresses?.[0]?.email_address ||
    "";

  const phone =
    data.phone_numbers?.find(
      (entry) => entry.id === data.primary_phone_number_id,
    )?.phone_number ||
    data.phone_numbers?.[0]?.phone_number ||
    "";

  const fullName =
    [data.first_name, data.last_name].filter(Boolean).join(" ") ||
    data.username ||
    "";

  return {
    clerkId: data.id,
    email,
    fullName,
    phone,
    avatarUrl: data.image_url || "",
  };
};

export const handleClerkWebhook = async (req, res) => {
  if (!process.env.CLERK_WEBHOOK_SIGNING_SECRET) {
    console.error("Missing CLERK_WEBHOOK_SIGNING_SECRET in server/.env");
    return res.status(503).json({
      success: false,
      message: "Webhook signing secret is not configured",
    });
  }

  let event;
  try {
    event = await verifyWebhook(req);
  } catch (error) {
    console.error("Clerk webhook verification failed:", error.message);
    return res.status(400).json({
      success: false,
      message: "Invalid webhook signature",
    });
  }

  console.log(`Clerk webhook verified: ${event.type}`);

  try {
    const eventType = event.type;

    if (eventType === "user.created" || eventType === "user.updated") {
      const profile = extractWebhookUserProfile(event.data);
      if (!profile.clerkId) {
        return res.status(400).json({
          success: false,
          message: "Missing user ID in webhook payload",
        });
      }

      const { user, created, updated } = await syncClerkUser(profile);
      await getOrCreateCart(user.id);

      return res.status(200).json({
        success: true,
        event: eventType,
        created,
        updated,
      });
    }

    if (eventType === "user.deleted") {
      const clerkId = event.data?.id;
      if (!clerkId) {
        return res.status(200).json({ success: true, ignored: true });
      }

      try {
        const deleted = await deleteUserByClerkId(clerkId);
        return res.status(200).json({
          success: true,
          event: eventType,
          deleted: Boolean(deleted),
        });
      } catch (dbError) {
        if (dbError?.code === "23503" || dbError?.cause?.code === "23503") {
          console.warn(
            `Skipped deleting user ${clerkId} because historical orders exist.`,
          );
          return res.status(200).json({
            success: true,
            event: eventType,
            deleted: false,
            reason: "retained_for_orders",
          });
        }
        throw dbError;
      }
    }

    return res.status(200).json({
      success: true,
      event: eventType,
      ignored: true,
    });
  } catch (error) {
    console.error("Clerk webhook handler error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to process webhook event",
    });
  }
};
