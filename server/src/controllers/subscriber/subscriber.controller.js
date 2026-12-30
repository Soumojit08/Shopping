import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "../../db/index.js";
import { subscribers } from "../../db/schema.js";

const subscribeSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
});

export const subscribeNewsletter = async (req, res) => {
  try {
    const parsed = subscribeSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message:
          parsed.error.issues[0]?.message || "Please enter a valid email",
      });
    }

    const email = parsed.data.email.toLowerCase();

    const [existing] = await db
      .select({ id: subscribers.id })
      .from(subscribers)
      .where(eq(subscribers.email, email))
      .limit(1);

    if (existing) {
      return res.status(200).json({
        success: true,
        alreadySubscribed: true,
        message: "You are already on the Private List.",
      });
    }

    await db.insert(subscribers).values({ email });

    return res.status(201).json({
      success: true,
      alreadySubscribed: false,
      message: "Welcome to the Private List.",
    });
  } catch (error) {
    console.error("Failed to subscribe email:", error.message);
    return res.status(500).json({
      success: false,
      message: "Could not subscribe right now.",
    });
  }
};
