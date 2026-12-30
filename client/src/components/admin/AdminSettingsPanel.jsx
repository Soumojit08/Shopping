import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@clerk/react";
import {
  IconCheck,
  IconDatabase,
  IconRefresh,
  IconTrash,
} from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import api from "@/lib/axios";

const AdminSettingsPanel = () => {
  const { getToken } = useAuth();
  const [form, setForm] = useState({
    announcementText: "",
    announcementEnabled: true,
    freeShippingThreshold: "2000",
    flatShippingFee: "99",
    supportEmail: "",
  });
  const [system, setSystem] = useState({
    database: "connected",
    redis: "disconnected",
    cachePrefix: "spitty:v1",
  });
  const [updatedAt, setUpdatedAt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [flushingScope, setFlushingScope] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchSettings = useCallback(async () => {
    const token = await getToken();
    if (!token) return null;
    const response = await api.get("/admin/settings", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data?.data || null;
  }, [getToken]);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const data = await fetchSettings();
        if (!active || !data) return;
        const s = data.settings;
        setForm({
          announcementText: s.announcementText || "",
          announcementEnabled: Boolean(s.announcementEnabled),
          freeShippingThreshold: String(s.freeShippingThreshold ?? 2000),
          flatShippingFee: String(s.flatShippingFee ?? 99),
          supportEmail: s.supportEmail || "",
        });
        setSystem(
          data.system || {
            database: "connected",
            redis: "disconnected",
            cachePrefix: "spitty:v1",
          },
        );
        setUpdatedAt(s.updatedAt || null);
        setError("");
      } catch (err) {
        if (!active) return;
        console.error("Failed to fetch admin settings:", err);
        setError("Could not load store settings right now.");
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [fetchSettings]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const token = await getToken();
      if (!token) return;

      const response = await api.patch(
        "/admin/settings",
        {
          announcementText: form.announcementText.trim(),
          announcementEnabled: form.announcementEnabled,
          freeShippingThreshold: Number(form.freeShippingThreshold),
          flatShippingFee: Number(form.flatShippingFee),
          supportEmail: form.supportEmail.trim(),
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      const saved = response.data?.data;
      if (saved) {
        setUpdatedAt(saved.updatedAt || null);
      }
      setMessage("Store settings saved.");
    } catch (err) {
      console.error("Failed to save settings:", err);
      setError(err.response?.data?.message || "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleFlushCache = async (scope) => {
    setFlushingScope(scope);
    setMessage("");
    setError("");

    try {
      const token = await getToken();
      if (!token) return;
      const response = await api.post(
        "/admin/settings/cache/flush",
        { scope },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setMessage(response.data?.message || "Cache cleared.");
    } catch (err) {
      console.error("Failed to flush cache:", err);
      setError(err.response?.data?.message || "Could not clear cache.");
    } finally {
      setFlushingScope(null);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Skeleton className="h-80 rounded-2xl lg:col-span-2" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {error && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs text-destructive">
          {error}
        </div>
      )}
      {message && !error && (
        <div className="flex items-center gap-2 rounded-xl border border-border bg-secondary/40 px-4 py-3 text-xs text-foreground">
          <IconCheck stroke={1.7} className="size-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Editable storefront configuration */}
        <form
          onSubmit={handleSave}
          className="flex flex-col rounded-2xl border border-border bg-card lg:col-span-2"
        >
          <div className="border-b border-border px-5 py-5 sm:px-6">
            <h2 className="font-heading text-base font-medium tracking-tight text-foreground sm:text-lg">
              Storefront Configuration
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Manage banner copy, shipping defaults, and customer support email.
            </p>
          </div>

          <div className="flex-1 space-y-5 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-secondary/20 px-4 py-3.5">
              <div className="space-y-0.5">
                <Label
                  htmlFor="setting-banner-toggle"
                  className="text-sm font-medium"
                >
                  Announcement Banner
                </Label>
                <p className="text-xs text-muted-foreground">
                  Show top promotional bar on the home page
                </p>
              </div>
              <Switch
                id="setting-banner-toggle"
                checked={form.announcementEnabled}
                onCheckedChange={(checked) =>
                  setForm((prev) => ({
                    ...prev,
                    announcementEnabled: Boolean(checked),
                  }))
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="setting-banner-text" className="text-xs">
                Banner Copy
              </Label>
              <Input
                id="setting-banner-text"
                required
                value={form.announcementText}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    announcementText: e.target.value,
                  }))
                }
                placeholder="Complimentary express shipping over ₹2,000 · AW 26"
                className="shadow-none"
              />
            </div>

            <Separator />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="setting-free-threshold" className="text-xs">
                  Free Shipping Threshold (INR)
                </Label>
                <Input
                  id="setting-free-threshold"
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={form.freeShippingThreshold}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      freeShippingThreshold: e.target.value,
                    }))
                  }
                  className="shadow-none"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="setting-flat-fee" className="text-xs">
                  Flat Shipping Fee (INR)
                </Label>
                <Input
                  id="setting-flat-fee"
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={form.flatShippingFee}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      flatShippingFee: e.target.value,
                    }))
                  }
                  className="shadow-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="setting-support-email" className="text-xs">
                Support Email
              </Label>
              <Input
                id="setting-support-email"
                type="email"
                required
                value={form.supportEmail}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, supportEmail: e.target.value }))
                }
                className="shadow-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <span className="text-xs text-muted-foreground">
              {updatedAt
                ? `Last saved ${new Date(updatedAt).toLocaleString("en-IN")}`
                : "Default configuration"}
            </span>
            <Button
              type="submit"
              size="sm"
              disabled={saving}
              className="text-xs font-medium tracking-wider uppercase shadow-none"
            >
              {saving ? "Saving..." : "Save settings"}
            </Button>
          </div>
        </form>

        {/* System & Cache management */}
        <section className="flex flex-col rounded-2xl border border-border bg-card">
          <div className="border-b border-border px-5 py-5">
            <div className="flex items-center gap-2">
              <IconDatabase stroke={1.5} className="size-4 text-foreground/80" />
              <h2 className="font-heading text-base font-medium tracking-tight text-foreground sm:text-lg">
                System & Cache
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Live infrastructure status and Redis controls.
            </p>
          </div>

          <div className="divide-y divide-border text-xs">
            <div className="flex items-center justify-between px-5 py-3.5">
              <span className="text-muted-foreground">PostgreSQL</span>
              <Badge
                variant={
                  system.database === "connected" ? "secondary" : "destructive"
                }
                className="text-xs capitalize"
              >
                {system.database}
              </Badge>
            </div>
            <div className="flex items-center justify-between px-5 py-3.5">
              <span className="text-muted-foreground">Redis Cache</span>
              <Badge
                variant={
                  system.redis === "connected" ? "secondary" : "destructive"
                }
                className="text-xs capitalize"
              >
                {system.redis}
              </Badge>
            </div>
            <div className="flex items-center justify-between px-5 py-3.5">
              <span className="text-muted-foreground">Key Prefix</span>
              <span className="font-mono text-foreground">
                {system.cachePrefix}
              </span>
            </div>
          </div>

          <Separator />

          <div className="flex flex-1 flex-col justify-between gap-2.5 p-5">
            <p className="text-xs text-muted-foreground">
              Clear cached responses immediately after bulk updates.
            </p>

            <div className="flex flex-col gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={Boolean(flushingScope)}
                onClick={() => handleFlushCache("products")}
                className="justify-start text-xs font-medium tracking-wider uppercase shadow-none"
              >
                <IconRefresh
                  stroke={1.5}
                  data-icon="inline-start"
                  className={flushingScope === "products" ? "animate-spin" : ""}
                />
                Flush product cache
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={Boolean(flushingScope)}
                onClick={() => handleFlushCache("settings")}
                className="justify-start text-xs font-medium tracking-wider uppercase shadow-none"
              >
                <IconRefresh
                  stroke={1.5}
                  data-icon="inline-start"
                  className={flushingScope === "settings" ? "animate-spin" : ""}
                />
                Flush settings cache
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={Boolean(flushingScope)}
                onClick={() => handleFlushCache("all")}
                className="justify-start text-xs font-medium tracking-wider text-destructive uppercase shadow-none hover:bg-destructive/10 hover:text-destructive"
              >
                <IconTrash stroke={1.5} data-icon="inline-start" />
                Flush all keys
              </Button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AdminSettingsPanel;
