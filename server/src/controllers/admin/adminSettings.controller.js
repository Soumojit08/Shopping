import { eq } from "drizzle-orm";
import { z } from "zod";
import { checkDbConnection, db } from "../../db/index.js";
import { storeSettings } from "../../db/schema.js";
import { isRedisReady } from "../../lib/redis.js";
import {
  buildCacheKey,
  getCache,
  invalidateCachePrefix,
  setCache,
} from "../../utils/cache.js";

const SETTINGS_ID = 1;
const SETTINGS_CACHE_TTL_SECONDS = 300;

const DEFAULT_SETTINGS = {
  id: SETTINGS_ID,
  announcementText: "Complimentary express shipping over ₹2,000 · AW 26",
  announcementEnabled: true,
  freeShippingThreshold: 2000,
  flatShippingFee: 99,
  supportEmail: "support@spitty.in",
};

const updateSettingsSchema = z.object({
  announcementText: z
    .string()
    .trim()
    .min(1, "Announcement text is required")
    .max(200),
  announcementEnabled: z.boolean(),
  freeShippingThreshold: z.coerce.number().min(0).max(100000),
  flatShippingFee: z.coerce.number().min(0).max(10000),
  supportEmail: z.string().trim().email("Enter a valid support email"),
});

const flushCacheSchema = z.object({
  scope: z.enum(["products", "settings", "all"]).default("products"),
});

const formatSettingsRow = (row) => {
  if (!row) return { ...DEFAULT_SETTINGS, updatedAt: null };
  return {
    id: row.id,
    announcementText: row.announcementText,
    announcementEnabled: Boolean(row.announcementEnabled),
    freeShippingThreshold: Number(row.freeShippingThreshold ?? 2000),
    flatShippingFee: Number(row.flatShippingFee ?? 99),
    supportEmail: row.supportEmail,
    updatedAt: row.updatedAt,
  };
};

const loadOrCreateSettings = async () => {
  const [existing] = await db
    .select()
    .from(storeSettings)
    .where(eq(storeSettings.id, SETTINGS_ID))
    .limit(1);

  if (existing) return formatSettingsRow(existing);

  const [created] = await db
    .insert(storeSettings)
    .values({ id: SETTINGS_ID })
    .onConflictDoNothing()
    .returning();

  if (created) return formatSettingsRow(created);

  const [fallback] = await db
    .select()
    .from(storeSettings)
    .where(eq(storeSettings.id, SETTINGS_ID))
    .limit(1);

  return formatSettingsRow(fallback);
};

export const getPublicSettings = async (req, res) => {
  try {
    const cacheKey = buildCacheKey("settings:public");
    const cached = await getCache(cacheKey);
    if (cached) {
      res.set("X-Cache", "HIT");
      return res.status(200).json(cached);
    }

    const settings = await loadOrCreateSettings();
    const payload = {
      success: true,
      data: {
        announcementText: settings.announcementText,
        announcementEnabled: settings.announcementEnabled,
        freeShippingThreshold: settings.freeShippingThreshold,
        flatShippingFee: settings.flatShippingFee,
        supportEmail: settings.supportEmail,
      },
    };

    await setCache(cacheKey, payload, SETTINGS_CACHE_TTL_SECONDS);
    res.set("X-Cache", "MISS");
    return res.status(200).json(payload);
  } catch (error) {
    console.error("Failed to load public settings:", error.message);
    return res.status(200).json({
      success: true,
      data: {
        announcementText: DEFAULT_SETTINGS.announcementText,
        announcementEnabled: DEFAULT_SETTINGS.announcementEnabled,
        freeShippingThreshold: DEFAULT_SETTINGS.freeShippingThreshold,
        flatShippingFee: DEFAULT_SETTINGS.flatShippingFee,
        supportEmail: DEFAULT_SETTINGS.supportEmail,
      },
    });
  }
};

export const getAdminSettings = async (req, res) => {
  try {
    const settings = await loadOrCreateSettings();
    let dbConnected = true;
    try {
      await checkDbConnection();
    } catch {
      dbConnected = false;
    }

    return res.status(200).json({
      success: true,
      data: {
        settings,
        system: {
          database: dbConnected ? "connected" : "disconnected",
          redis: isRedisReady() ? "connected" : "disconnected",
          cachePrefix: "spitty:v1",
        },
      },
    });
  } catch (error) {
    console.error("Failed to load admin settings:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to load store settings",
    });
  }
};

export const updateAdminSettings = async (req, res) => {
  try {
    const parsed = updateSettingsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || "Invalid settings values",
      });
    }

    const {
      announcementText,
      announcementEnabled,
      freeShippingThreshold,
      flatShippingFee,
      supportEmail,
    } = parsed.data;

    await loadOrCreateSettings();

    const [updated] = await db
      .update(storeSettings)
      .set({
        announcementText,
        announcementEnabled,
        freeShippingThreshold: freeShippingThreshold.toFixed(2),
        flatShippingFee: flatShippingFee.toFixed(2),
        supportEmail,
        updatedAt: new Date(),
      })
      .where(eq(storeSettings.id, SETTINGS_ID))
      .returning();

    await invalidateCachePrefix("settings:");

    return res.status(200).json({
      success: true,
      message: "Settings saved",
      data: formatSettingsRow(updated),
    });
  } catch (error) {
    console.error("Failed to update admin settings:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to update settings",
    });
  }
};

export const flushAdminCache = async (req, res) => {
  try {
    const parsed = flushCacheSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid cache scope",
      });
    }

    if (!isRedisReady()) {
      return res.status(503).json({
        success: false,
        message: "Redis cache is currently disconnected",
      });
    }

    const { scope } = parsed.data;
    let deletedKeys = 0;
    if (scope === "products") {
      deletedKeys = await invalidateCachePrefix("products:");
    } else if (scope === "settings") {
      deletedKeys = await invalidateCachePrefix("settings:");
    } else {
      deletedKeys = await invalidateCachePrefix("");
    }

    return res.status(200).json({
      success: true,
      message: `Cleared ${deletedKeys} cached ${scope === "all" ? "" : `${scope} `}key${deletedKeys === 1 ? "" : "s"}`,
      data: { scope, deletedKeys },
    });
  } catch (error) {
    console.error("Failed to flush cache:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to flush cache",
    });
  }
};
