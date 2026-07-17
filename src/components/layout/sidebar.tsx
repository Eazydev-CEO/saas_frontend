"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, BarChart3, CreditCard, Key, Settings,
  User, Shield, LogOut, ChevronLeft, Zap, Users, Activity,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth.store";
import { useUIStore } from "@/store/ui.store";
import { useMySubscription } from "@/hooks";
import { authService } from "@/services/auth.service";
import { tokenStorage } from "@/lib/api-client";
import { Avatar, AvatarFallback } from "@/components/ui";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { getPlanColor } from "@/lib/utils";

const customerNav = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/subscriptions", label: "Subscription", icon: CreditCard },
  { href: "/api-keys", label: "API Keys", icon: Key },
];

const accountNav = [
  { href: "/profile", label: "Profile", icon: User },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/security", label: "Security", icon: Shield },
];

const adminNav = [
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/subscriptions", label: "Subscriptions", icon: CreditCard },
  { href: "/admin/analytics", label: "System Analytics", icon: Activity },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const { sidebarOpen, toggleSidebar } = useUIStore();
  const router = useRouter();
  const { data: subscription } = useMySubscription();

  // Read the real plan. This badge used to be hardcoded to "FREE", so a
  // subscriber was shown the wrong tier on every page.
  const planSlug = subscription?.plan?.slug;
  const planName = subscription?.plan?.name ?? "";

  const handleLogout = async () => {
    const refresh = tokenStorage.getRefresh();
    if (refresh) {
      try { await authService.logout(refresh); } catch {}
    }
    logout();
    toast.success("Logged out");
    router.push("/login");
  };

  const initials = user
    ? `${user.first_name?.[0] ?? ""}${user.last_name?.[0] ?? ""}`.toUpperCase() || user.email[0].toUpperCase()
    : "?";

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 flex h-screen flex-col border-r bg-card transition-all duration-300",
        sidebarOpen ? "w-60" : "w-16"
      )}
    >
      {/* Logo */}
      <div className="flex h-16 items-center justify-between px-4 border-b">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Zap className="h-4 w-4 text-primary-foreground" />
          </div>
          {sidebarOpen && (
            <span className="font-semibold text-foreground">SaaS Platform</span>
          )}
        </Link>
        <button
          onClick={toggleSidebar}
          className="rounded-md p-1 hover:bg-accent text-muted-foreground"
        >
          <ChevronLeft
            className={cn("h-4 w-4 transition-transform", !sidebarOpen && "rotate-180")}
          />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 scrollbar-thin">
        <NavSection
          label="Main"
          items={customerNav}
          pathname={pathname}
          collapsed={!sidebarOpen}
        />

        {user?.role !== "customer" && (
          <NavSection
            label="Admin"
            items={adminNav}
            pathname={pathname}
            collapsed={!sidebarOpen}
          />
        )}

        <NavSection
          label="Account"
          items={accountNav}
          pathname={pathname}
          collapsed={!sidebarOpen}
        />
      </nav>

      {/* User footer */}
      <div className="border-t p-3">
        <div className={cn("flex items-center gap-3", !sidebarOpen && "justify-center")}>
          <Avatar className="h-8 w-8 shrink-0">
            <AvatarFallback className="text-xs">{initials}</AvatarFallback>
          </Avatar>
          {sidebarOpen && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.full_name || user?.email}</p>
              <div className="flex items-center gap-1.5">
                {planSlug && (
                  <span className={cn("text-[10px] font-medium px-1.5 py-0.5 rounded-full", getPlanColor(planSlug))}>
                    {planName.toUpperCase()}
                  </span>
                )}
              </div>
            </div>
          )}
          {sidebarOpen && (
            <button
              onClick={handleLogout}
              className="rounded-md p-1.5 hover:bg-accent text-muted-foreground hover:text-foreground"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}

function NavSection({
  label,
  items,
  pathname,
  collapsed,
}: {
  label: string;
  items: { href: string; label: string; icon: React.ElementType }[];
  pathname: string;
  collapsed: boolean;
}) {
  return (
    <div className="mb-4">
      {!collapsed && (
        <p className="px-4 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
      )}
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 mx-2 my-0.5 rounded-md px-3 py-2 text-sm transition-colors",
              active
                ? "bg-primary/10 text-primary font-medium"
                : "text-muted-foreground hover:bg-accent hover:text-foreground",
              collapsed && "justify-center px-2"
            )}
            title={collapsed ? item.label : undefined}
          >
            <item.icon className="h-4 w-4 shrink-0" />
            {!collapsed && <span>{item.label}</span>}
          </Link>
        );
      })}
    </div>
  );
}
