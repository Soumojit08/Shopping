import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@clerk/react";
import {
  IconArrowUpRight,
  IconPackage,
  IconRefresh,
  IconSettings,
  IconShirt,
  IconUsers,
} from "@tabler/icons-react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminStatCards from "@/components/admin/AdminStatCards";
import AdminAnalyticsPanel from "@/components/admin/AdminAnalyticsPanel";
import AdminSectionPlaceholder from "@/components/admin/AdminSectionPlaceholder";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { useUserProfile } from "@/context/user-context";
import api from "@/lib/axios";

const sectionMeta = {
  overview: {
    label: "Overview",
    title: "Studio Overview",
    subtitle: "Live snapshot of revenue, orders, customers, and catalog scale.",
  },
  analytics: {
    label: "Analytics",
    title: "Store Analytics",
    subtitle:
      "Trend visualization, fulfillment pipeline, and conversion structure.",
  },
  orders: {
    label: "Orders",
    title: "Order Management",
    subtitle:
      "Review orders, update fulfillment statuses, and inspect payment records.",
  },
  products: {
    label: "Products",
    title: "Product Catalog",
    subtitle:
      "Browse catalog items, manage pricing, featured highlights, and visibility.",
  },
  customers: {
    label: "Customers",
    title: "Customers & Roles",
    subtitle:
      "View registered accounts, order counts, and access roles across the storefront.",
  },
  settings: {
    label: "Settings",
    title: "Store Settings",
    subtitle:
      "Configure storefront announcements, shipping thresholds, and cache controls.",
  },
};

const Admin = () => {
  const { getToken } = useAuth();
  const { appUser, refreshUser } = useUserProfile();
  const [activeSection, setActiveSection] = useState("overview");
  const [range, setRange] = useState("7d");
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchOverviewData = useCallback(async () => {
    const token = await getToken();
    if (!token) {
      return { error: "Unable to verify your session token.", stats: null };
    }

    const response = await api.get("/admin/overview", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return { error: "", stats: response.data?.data?.stats || null };
  }, [getToken]);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const result = await fetchOverviewData();
        if (!active) return;
        setStats(result.stats);
        setError(result.error);
      } catch (err) {
        if (!active) return;
        console.error("Failed to load admin overview:", err);
        setError("Could not load live store metrics right now.");
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [fetchOverviewData]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const [, result] = await Promise.all([refreshUser(), fetchOverviewData()]);
      setStats(result.stats);
      setError(result.error);
    } catch (err) {
      console.error("Failed to refresh admin overview:", err);
      setError("Could not load live store metrics right now.");
    } finally {
      setRefreshing(false);
    }
  };

  const currentMeta = sectionMeta[activeSection] || sectionMeta.overview;

  return (
    <SidebarProvider defaultOpen>
      <AdminSidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        appUser={appUser}
      />

      <SidebarInset className="min-h-screen bg-background text-foreground">
        {/* Flat hairline top bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background/85 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <SidebarTrigger className="size-8 shrink-0 text-muted-foreground hover:text-foreground" />
            <Separator orientation="vertical" className="h-5" />
            <div className="flex min-w-0 items-center gap-2 text-xs">
              <span className="hidden text-muted-foreground sm:inline">
                Admin
              </span>
              <span className="hidden text-muted-foreground/50 sm:inline">
                /
              </span>
              <span className="truncate font-medium tracking-wider text-foreground uppercase">
                {currentMeta.label}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={refreshing}
              className="h-8 border-border bg-background text-xs font-medium tracking-wider uppercase shadow-none"
            >
              <IconRefresh
                stroke={1.5}
                data-icon="inline-start"
                className={refreshing ? "animate-spin" : ""}
              />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<Link to="/shop" />}
              className="h-8 text-xs font-medium tracking-wider uppercase"
            >
              <span className="hidden sm:inline">View store</span>
              <IconArrowUpRight stroke={1.5} data-icon="inline-end" />
            </Button>
          </div>
        </header>

        {/* Main workspace content */}
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
          <div className="space-y-1">
            <h1 className="font-heading text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
              {currentMeta.title}
            </h1>
            <p className="text-sm text-muted-foreground">
              {currentMeta.subtitle}
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs text-destructive">
              {error}
            </div>
          )}

          {activeSection === "overview" && (
            <div className="space-y-6">
              <AdminStatCards stats={stats} loading={loading} />
              <AdminAnalyticsPanel
                stats={stats}
                range={range}
                onRangeChange={setRange}
              />
            </div>
          )}

          {activeSection === "analytics" && (
            <AdminAnalyticsPanel
              stats={stats}
              range={range}
              onRangeChange={setRange}
              detailed
            />
          )}

          {activeSection === "orders" && (
            <AdminSectionPlaceholder
              title="Orders"
              description="Live order records and fulfillment status controls."
              icon={IconPackage}
              columns={[
                "Order #",
                "Customer",
                "Items",
                "Total",
                "Payment",
                "Status",
                "Date",
              ]}
              emptyTitle="Orders table ready"
              emptyDescription="Connect admin order listing and status-update endpoints to manage pending, processing, shipped, and delivered orders."
            />
          )}

          {activeSection === "products" && (
            <AdminSectionPlaceholder
              title="Products"
              description="Catalog items, pricing, featured picks, and visibility."
              icon={IconShirt}
              columns={[
                "Product",
                "Category",
                "Brand",
                "Price",
                "Rating",
                "Actions",
              ]}
              emptyTitle="Catalog table ready"
              emptyDescription="Wire product search, create/edit dialogs, and category curation controls into this panel."
            />
          )}

          {activeSection === "customers" && (
            <AdminSectionPlaceholder
              title="Customers"
              description="Registered accounts, order volume, and role permissions."
              icon={IconUsers}
              columns={["Name", "Email", "Role", "Orders", "Joined"]}
              emptyTitle="Customers directory ready"
              emptyDescription="Connect an admin users endpoint to inspect customer profiles and manage admin or user permissions."
            />
          )}

          {activeSection === "settings" && (
            <AdminSectionPlaceholder
              title="Settings"
              description="Storefront banners, shipping thresholds, and cache settings."
              icon={IconSettings}
              columns={["Setting", "Current Value", "Scope", "Status"]}
              emptyTitle="Settings panel ready"
              emptyDescription="Add editable settings forms here for shipping fees, announcement banner copy, and cache invalidation actions."
            />
          )}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default Admin;
