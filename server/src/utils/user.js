import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { users } from "../db/schema.js";

export const getUserByClerkId = async (clerkId) => {
  if (!clerkId) return null;
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.clerkId, clerkId))
    .limit(1);
  return user || null;
};

export const deleteUserByClerkId = async (clerkId) => {
  if (!clerkId) return null;
  const [deleted] = await db
    .delete(users)
    .where(eq(users.clerkId, clerkId))
    .returning({ id: users.id, clerkId: users.clerkId });
  return deleted || null;
};

export const syncClerkUser = async ({
  clerkId,
  email,
  fullName,
  phone,
  avatarUrl,
}) => {
  const cleanClerkId = String(clerkId || "").trim();
  if (!cleanClerkId) {
    throw new Error("clerkId is required to sync user");
  }

  const cleanEmail = typeof email === "string" ? email.trim() : "";
  const cleanName = typeof fullName === "string" ? fullName.trim() : "";
  const cleanPhone = typeof phone === "string" ? phone.trim() : "";
  const cleanAvatar = typeof avatarUrl === "string" ? avatarUrl.trim() : "";

  const existing = await getUserByClerkId(cleanClerkId);

  if (existing) {
    const updates = {};
    if (cleanEmail && cleanEmail !== existing.email) updates.email = cleanEmail;
    if (cleanName && cleanName !== (existing.fullName || "")) {
      updates.fullName = cleanName;
    }
    if (cleanPhone && cleanPhone !== (existing.phone || "")) {
      updates.phone = cleanPhone;
    }
    if (cleanAvatar && cleanAvatar !== (existing.avatarUrl || "")) {
      updates.avatarUrl = cleanAvatar;
    }

    if (Object.keys(updates).length === 0) {
      return { user: existing, created: false, updated: false };
    }

    updates.updatedAt = new Date();
    const [updated] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, existing.id))
      .returning();

    return { user: updated, created: false, updated: true };
  }

  const safeEmail = cleanEmail || `${cleanClerkId}@clerk.local`;

  const [created] = await db
    .insert(users)
    .values({
      clerkId: cleanClerkId,
      email: safeEmail,
      fullName: cleanName || null,
      phone: cleanPhone || null,
      avatarUrl: cleanAvatar || null,
    })
    .onConflictDoNothing()
    .returning();

  if (created) {
    return { user: created, created: true, updated: false };
  }

  // Handle race condition or pre-existing email record
  const byClerk = await getUserByClerkId(cleanClerkId);
  if (byClerk) {
    return { user: byClerk, created: false, updated: false };
  }

  const [byEmail] = await db
    .select()
    .from(users)
    .where(eq(users.email, safeEmail))
    .limit(1);

  if (byEmail) {
    const [relinked] = await db
      .update(users)
      .set({
        clerkId: cleanClerkId,
        fullName: cleanName || byEmail.fullName,
        phone: cleanPhone || byEmail.phone,
        avatarUrl: cleanAvatar || byEmail.avatarUrl,
        updatedAt: new Date(),
      })
      .where(eq(users.id, byEmail.id))
      .returning();
    return { user: relinked, created: false, updated: true };
  }

  throw new Error("Could not sync user record");
};
