import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "../../db/index.js";
import { addresses } from "../../db/schema.js";

const addressSchema = z.object({
  label: z.string().trim().max(40).optional().default("Home"),
  recipientName: z.string().trim().min(2, "Recipient name is required").max(120),
  phone: z.string().trim().min(6, "Valid phone number is required").max(24),
  line1: z.string().trim().min(3, "Address line 1 is required").max(200),
  line2: z.string().trim().max(200).optional().default(""),
  city: z.string().trim().min(2, "City is required").max(100),
  state: z.string().trim().min(2, "State is required").max(100),
  postalCode: z.string().trim().min(3, "Postal code is required").max(20),
  country: z.string().trim().min(2).max(80).optional().default("India"),
  isDefault: z.boolean().optional().default(false),
});

const updateAddressSchema = addressSchema.partial();

const listUserAddresses = async (userId) =>
  db
    .select()
    .from(addresses)
    .where(eq(addresses.userId, userId))
    .orderBy(desc(addresses.isDefault), desc(addresses.updatedAt), desc(addresses.id));

export const getAddresses = async (req, res) => {
  try {
    const data = await listUserAddresses(req.appUser.id);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("Failed to fetch addresses:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch addresses",
    });
  }
};

export const createAddress = async (req, res) => {
  try {
    const parsed = addressSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || "Invalid address details",
      });
    }

    const userId = req.appUser.id;
    const payload = parsed.data;

    const created = await db.transaction(async (tx) => {
      const existing = await tx
        .select({ id: addresses.id })
        .from(addresses)
        .where(eq(addresses.userId, userId))
        .limit(1);

      const shouldBeDefault = payload.isDefault || existing.length === 0;

      if (shouldBeDefault) {
        await tx
          .update(addresses)
          .set({ isDefault: false, updatedAt: new Date() })
          .where(eq(addresses.userId, userId));
      }

      const [row] = await tx
        .insert(addresses)
        .values({
          userId,
          label: payload.label || "Home",
          recipientName: payload.recipientName,
          phone: payload.phone,
          line1: payload.line1,
          line2: payload.line2 || null,
          city: payload.city,
          state: payload.state,
          postalCode: payload.postalCode,
          country: payload.country || "India",
          isDefault: shouldBeDefault,
        })
        .returning();

      return row;
    });

    const all = await listUserAddresses(userId);
    return res.status(201).json({
      success: true,
      message: "Address saved",
      data: created,
      addresses: all,
    });
  } catch (error) {
    console.error("Failed to create address:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to save address",
    });
  }
};

export const updateAddress = async (req, res) => {
  try {
    const addressId = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(addressId) || addressId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID",
      });
    }

    const parsed = updateAddressSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || "Invalid address details",
      });
    }

    const userId = req.appUser.id;
    const payload = parsed.data;

    const updated = await db.transaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(addresses)
        .where(and(eq(addresses.id, addressId), eq(addresses.userId, userId)))
        .limit(1);

      if (!existing) return null;

      if (payload.isDefault) {
        await tx
          .update(addresses)
          .set({ isDefault: false, updatedAt: new Date() })
          .where(eq(addresses.userId, userId));
      }

      const [row] = await tx
        .update(addresses)
        .set({
          ...(payload.label !== undefined ? { label: payload.label } : {}),
          ...(payload.recipientName !== undefined
            ? { recipientName: payload.recipientName }
            : {}),
          ...(payload.phone !== undefined ? { phone: payload.phone } : {}),
          ...(payload.line1 !== undefined ? { line1: payload.line1 } : {}),
          ...(payload.line2 !== undefined
            ? { line2: payload.line2 || null }
            : {}),
          ...(payload.city !== undefined ? { city: payload.city } : {}),
          ...(payload.state !== undefined ? { state: payload.state } : {}),
          ...(payload.postalCode !== undefined
            ? { postalCode: payload.postalCode }
            : {}),
          ...(payload.country !== undefined
            ? { country: payload.country }
            : {}),
          ...(payload.isDefault !== undefined
            ? { isDefault: payload.isDefault }
            : {}),
          updatedAt: new Date(),
        })
        .where(eq(addresses.id, existing.id))
        .returning();

      return row;
    });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    const all = await listUserAddresses(userId);
    return res.status(200).json({
      success: true,
      message: "Address updated",
      data: updated,
      addresses: all,
    });
  } catch (error) {
    console.error("Failed to update address:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to update address",
    });
  }
};

export const deleteAddress = async (req, res) => {
  try {
    const addressId = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(addressId) || addressId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID",
      });
    }

    const userId = req.appUser.id;

    const deleted = await db.transaction(async (tx) => {
      const [removed] = await tx
        .delete(addresses)
        .where(and(eq(addresses.id, addressId), eq(addresses.userId, userId)))
        .returning();

      if (!removed) return null;

      if (removed.isDefault) {
        const [nextDefault] = await tx
          .select({ id: addresses.id })
          .from(addresses)
          .where(eq(addresses.userId, userId))
          .orderBy(desc(addresses.updatedAt), desc(addresses.id))
          .limit(1);

        if (nextDefault) {
          await tx
            .update(addresses)
            .set({ isDefault: true, updatedAt: new Date() })
            .where(eq(addresses.id, nextDefault.id));
        }
      }

      return removed;
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    const all = await listUserAddresses(userId);
    return res.status(200).json({
      success: true,
      message: "Address deleted",
      addresses: all,
    });
  } catch (error) {
    console.error("Failed to delete address:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to delete address",
    });
  }
};
