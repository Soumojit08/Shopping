import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@clerk/react";
import {
  IconArrowUpRight,
  IconChartLine,
  IconLayoutDashboard,
  IconPackage,
  IconRefresh,
  IconSettings,
  IconShieldCheck,
  IconShirt,
  IconUsers,
} from "@tabler/icons-react";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import AdminStatCards from "@/components/admin/AdminStatCards";
import AdminAnalyticsPanel from "@/components/admin/AdminAnalyticsPanel";
import AdminSectionPlaceholder from "@/components/admin/AdminSectionPlaceholder";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUserProfile } from "@/context/user-context";
import api from "@/lib/axios";

const sectionTabs = [
  { value: "overview", label: "Overview", icon: IconLayoutDashboard },
  { value: "analytics", label: "Analytics", icon: IconChartLine },
  { value: "orders", label: "Orders", icon: IconPackage },
  { value: "products", label: "Products", icon: IconShirt },
  { value: "customers", label: "Customers", icon: IconUsers },
  { value: "settings", label: "Settings", icon: IconSettings },
];

const Admin = () => {
  const { getToken } = useAuth();
  const { appUser, refreshUser } = useUserProfile();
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

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="secondary"
                className="gap-1.5 text-xs font-medium tracking-widest uppercase"
              >
                <IconShieldCheck stroke={1.6} className="size-3.5" />
                Admin
              </Badge>
              {appUser?.email && (
                <span className="text-xs text-muted-foreground">
                  {appUser.email}
                </span>
              )}
            </div>
            <h1 className="font-heading text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
              SPITTY Dashboard
            </h1>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Manage store performance, analytics, orders, catalog, and
              customer accounts from one workspace.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={refreshing}
              className="text-xs font-medium tracking-widest uppercase"
            >
              <IconRefresh
                stroke={1.5}
                data-icon="inline-start"
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </Button>
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<Link to="/shop" />}
              className="text-xs font-medium tracking-widest uppercase"
            >
              View store
              <IconArrowUpRight stroke={1.5} data-icon="inline-end" />
            </Button>
          </div>
        </div>

        <Separator className="my-8" />

        {error && (
          <div className="mb-6 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs text-destructive">
            {error}
          </div>
        )}

        {/* Section tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <div className="overflow-x-auto pb-1">
            <TabsList className="inline-flex h-auto min-w-max gap-1 p-1">
              {sectionTabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <TabsTrigger
                    key={tab.value}
                    value={tab.value}
                    className="gap-1.5 px-3 py-2 text-xs font-medium tracking-widest uppercase"
                  >
                    <Icon stroke={1.5} className="size-4" />
                    {tab.label}
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </div>

          <TabsContent value="overview" className="space-y-6">
            <AdminStatCards stats={stats} loading={loading} />
            <AdminAnalyticsPanel />
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <AdminAnalyticsPanel detailed />
          </TabsContent>

          <TabsContent value="orders">
            <AdminSectionPlaceholder
              title="Order Management"
              description="Review orders, update fulfillment statuses, and inspect payment records."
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
              emptyTitle="Orders table will appear here"
              emptyDescription="Connect admin order listing and status-update endpoints to manage pending, processing, shipped, and delivered orders."
            />
          </TabsContent>

          <TabsContent value="products">
            <AdminSectionPlaceholder
              title="Product Catalog"
              description="Browse catalog items, manage pricing, featured highlights, and inventory visibility."
              icon={IconShirt}
              columns={[
                "Product",
                "Category",
                "Brand",
                "Price",
                "Rating",
                "Actions",
              ]}
              emptyTitle="Catalog management table will appear here"
              emptyDescription="Wire product search, create/edit dialogs, and category curation controls into this panel."
            />
          </TabsContent>

          <TabsContent value="customers">
            <AdminSectionPlaceholder
              title="Customers & Roles"
              description="View registered accounts, order counts, and access roles across the storefront."
              icon={IconUsers}
              columns={["Name", "Email", "Role", "Orders", "Joined"]}
              emptyTitle="Customers directory will appear here"
              emptyDescription="Connect an admin users endpoint to inspect customer profiles and manage admin or user permissions."
            />
          </TabsContent>

          <TabsContent value="settings">
            <AdminSectionPlaceholder
              title="Store Settings"
              description="Configure storefront announcements, shipping thresholds, tax rules, and newsletter defaults."
              icon={IconSettings}
              columns={["Setting", "Current Value", "Scope", "Status"]}
              emptyTitle="Store configuration controls will appear here"
              emptyDescription="Add editable settings forms here for shipping fees, announcement banner copy, and cache invalidation actions."
            />
          </TabsContent>
        </Tabs>
      </main>

      <Footer />
    </div>
  );
};

export default Admin;
