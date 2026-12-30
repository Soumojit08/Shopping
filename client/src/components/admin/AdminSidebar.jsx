import { Link } from "react-router-dom";
import {
  IconArrowLeft,
  IconChartLine,
  IconLayoutDashboard,
  IconMoon,
  IconPackage,
  IconSettings,
  IconShirt,
  IconSun,
  IconUsers,
} from "@tabler/icons-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import { useTheme } from "@/context/theme-context";

const workspaceNav = [
  { value: "overview", label: "Overview", icon: IconLayoutDashboard },
  { value: "analytics", label: "Analytics", icon: IconChartLine },
  { value: "orders", label: "Orders", icon: IconPackage },
  { value: "products", label: "Products", icon: IconShirt },
  { value: "customers", label: "Customers", icon: IconUsers },
];

const systemNav = [{ value: "settings", label: "Settings", icon: IconSettings }];

const getInitials = (name, email) => {
  const source = (name || email || "A").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
};

const AdminSidebar = ({ activeSection, onSelectSection, appUser }) => {
  const { isDark, toggleTheme } = useTheme();
  const { isMobile, setOpenMobile } = useSidebar();

  const handleSelect = (value) => {
    onSelectSection(value);
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <Sidebar collapsible="icon" className="border-r border-border bg-sidebar">
      {/* Brand header */}
      <SidebarHeader className="px-3 py-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip="SPITTY Home"
              render={<Link to="/" />}
              className="hover:bg-sidebar-accent/70"
            >
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-foreground font-heading text-xs font-semibold text-background">
                SP
              </div>
              <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                <div className="grid min-w-0 leading-tight">
                  <span className="truncate font-heading text-sm font-semibold tracking-widest uppercase">
                    SPITTY
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    Studio Admin
                  </span>
                </div>
                <Badge
                  variant="secondary"
                  className="shrink-0 text-xs font-medium uppercase"
                >
                  Pro
                </Badge>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarSeparator className="mx-0" />

      {/* Main navigation */}
      <SidebarContent className="py-2">
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-medium tracking-widest uppercase">
            Workspace
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {workspaceNav.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.value;
                return (
                  <SidebarMenuItem key={item.value}>
                    <SidebarMenuButton
                      isActive={isActive}
                      tooltip={item.label}
                      onClick={() => handleSelect(item.value)}
                      className="h-9 gap-2.5 text-sm font-medium transition-colors"
                    >
                      <Icon stroke={isActive ? 1.8 : 1.5} className="size-4" />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-2">
          <SidebarGroupLabel className="text-xs font-medium tracking-widest uppercase">
            System
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {systemNav.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.value;
                return (
                  <SidebarMenuItem key={item.value}>
                    <SidebarMenuButton
                      isActive={isActive}
                      tooltip={item.label}
                      onClick={() => handleSelect(item.value)}
                      className="h-9 gap-2.5 text-sm font-medium transition-colors"
                    >
                      <Icon stroke={isActive ? 1.8 : 1.5} className="size-4" />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarSeparator className="mx-0" />

      {/* Footer actions + profile */}
      <SidebarFooter className="gap-1 p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip={isDark ? "Light mode" : "Dark mode"}
              onClick={toggleTheme}
              className="h-9 gap-2.5 text-xs font-medium tracking-wider uppercase"
            >
              {isDark ? (
                <IconSun stroke={1.5} className="size-4" />
              ) : (
                <IconMoon stroke={1.5} className="size-4" />
              )}
              <span>{isDark ? "Light mode" : "Dark mode"}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Back to storefront"
              render={<Link to="/shop" />}
              className="h-9 gap-2.5 text-xs font-medium tracking-wider uppercase"
            >
              <IconArrowLeft stroke={1.5} className="size-4" />
              <span>Storefront</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>

        <SidebarSeparator className="my-1" />

        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip={appUser?.email || "Admin profile"}
              render={<Link to="/profile" />}
            >
              <Avatar className="size-7 rounded-full border border-border">
                <AvatarImage
                  src={appUser?.avatarUrl || ""}
                  alt={appUser?.fullName || "Admin"}
                />
                <AvatarFallback className="text-xs font-medium">
                  {getInitials(appUser?.fullName, appUser?.email)}
                </AvatarFallback>
              </Avatar>
              <div className="grid min-w-0 flex-1 text-left leading-tight">
                <span className="truncate text-sm font-medium text-foreground">
                  {appUser?.fullName || "Administrator"}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {appUser?.email || "admin@spitty"}
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
};

export default AdminSidebar;
