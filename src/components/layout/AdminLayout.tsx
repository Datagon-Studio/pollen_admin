import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  Users,
  Wallet,
  HandCoins,
  BarChart3,
  Landmark,
  ShieldCheck,
  Settings,
  Percent,
  LogOut,
  Menu,
  X,
  Moon,
  Sun,
  ScrollText,
  UserRound,
  CreditCard,
  PanelLeft,
  PanelLeftClose,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { useStaffRole } from "@/hooks/useStaffRole";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { staffRoleLabel } from "@/lib/staff-roles";

type NavItem = {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  /** Visible to ops + superadmin */
  complianceOnly?: boolean;
  /** Visible to superadmin only */
  platformAdminOnly?: boolean;
};

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Accounts", href: "/accounts", icon: Building2 },
  { label: "Members", href: "/members", icon: Users },
  { label: "Funds", href: "/funds", icon: Wallet },
  { label: "Contributions", href: "/contributions", icon: HandCoins },
  { label: "Transaction audit", href: "/payments", icon: CreditCard },
  { label: "Reports", href: "/reports", icon: BarChart3 },
  { label: "Audit log", href: "/audit", icon: ScrollText },
  { label: "Settlements", href: "/settlements", icon: Landmark, complianceOnly: true },
  { label: "KYC", href: "/kyc", icon: ShieldCheck, complianceOnly: true },
  { label: "Staff", href: "/settings/staff", icon: Settings, platformAdminOnly: true },
  { label: "Fees", href: "/settings/fees", icon: Percent, platformAdminOnly: true },
  { label: "Profile", href: "/profile", icon: UserRound },
];

const envLabel = import.meta.env.VITE_APP_ENV || import.meta.env.MODE;
const SIDEBAR_COLLAPSED_KEY = "pollean-admin-sidebar-collapsed";

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { profile, role, canMutateCompliance, canManagePlatform } = useStaffRole();
  const { theme, setTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "1";
  });
  const isDark = theme === "dark";

  useEffect(() => {
    window.localStorage.setItem(SIDEBAR_COLLAPSED_KEY, collapsed ? "1" : "0");
  }, [collapsed]);

  const visibleNav = navItems.filter((item) => {
    if (item.platformAdminOnly) return canManagePlatform;
    if (item.complianceOnly) return canMutateCompliance;
    return true;
  });

  const handleSignOut = async () => {
    await logout();
    navigate("/signin", { replace: true });
  };

  const NavLinks = ({ iconOnly = false }: { iconOnly?: boolean }) => (
    <>
      {visibleNav.map((item) => {
        const active =
          item.href === "/"
            ? location.pathname === "/"
            : location.pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            to={item.href}
            title={iconOnly ? item.label : undefined}
            aria-label={item.label}
            onClick={() => setMobileOpen(false)}
            className={cn(
              "flex items-center rounded-md text-sm font-medium transition-colors",
              iconOnly ? "justify-center px-2 py-2.5" : "gap-3 px-3 py-2",
              active
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {!iconOnly && <span className="truncate">{item.label}</span>}
          </Link>
        );
      })}
    </>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "hidden h-full shrink-0 flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border md:flex transition-[width] duration-200",
          collapsed ? "w-14" : "w-60"
        )}
      >
        <div
          className={cn(
            "h-14 border-b border-sidebar-border flex shrink-0",
            collapsed ? "items-center justify-center px-1" : "items-center justify-between gap-2 px-3"
          )}
        >
          {!collapsed && (
            <div className="min-w-0">
              <p className="font-semibold tracking-tight leading-tight truncate">Pollean Admin</p>
              <p className="text-xs text-sidebar-foreground/60 leading-tight truncate">
                System operations
              </p>
            </div>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0 text-sidebar-foreground/70 hover:text-sidebar-accent-foreground hover:bg-sidebar-accent"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <PanelLeft className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </Button>
        </div>
        <nav className={cn("flex-1 space-y-1 overflow-y-auto", collapsed ? "p-1.5" : "p-3")}>
          <NavLinks iconOnly={collapsed} />
        </nav>
        <div
          className={cn(
            "border-t border-sidebar-border shrink-0",
            collapsed ? "p-1.5" : "p-3 space-y-3"
          )}
        >
          {!collapsed ? (
            <button
              type="button"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              className="w-full flex items-center justify-between gap-3 rounded-md border border-sidebar-border bg-sidebar-accent/40 px-3 py-2 text-left hover:bg-sidebar-accent transition-colors"
              aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            >
              <div className="flex items-center gap-2 min-w-0">
                {isDark ? (
                  <Moon className="h-4 w-4 shrink-0" />
                ) : (
                  <Sun className="h-4 w-4 shrink-0" />
                )}
                <div className="min-w-0">
                  <p className="text-sm font-medium leading-tight">Theme</p>
                  <p className="text-xs text-sidebar-foreground/60">
                    {isDark ? "Dark" : "Light"}
                  </p>
                </div>
              </div>
              <span
                className={cn(
                  "relative h-5 w-9 rounded-full transition-colors",
                  isDark ? "bg-primary" : "bg-sidebar-foreground/20"
                )}
                aria-hidden
              >
                <span
                  className={cn(
                    "absolute top-0.5 h-4 w-4 rounded-full bg-background shadow transition-transform",
                    isDark ? "left-4" : "left-0.5"
                  )}
                />
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              className="w-full flex items-center justify-center p-2 rounded-md text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
              aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
              title={isDark ? "Switch to light theme" : "Switch to dark theme"}
            >
              {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
          )}
          {!collapsed && (
            <p className="px-1 text-xs text-sidebar-foreground/60">
              Platform-wide · GHS · Africa/Accra
            </p>
          )}
        </div>
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="h-14 border-b bg-card flex items-center justify-between px-4 gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileOpen((o) => !o)}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
            {envLabel !== "production" && (
              <Badge variant="warning" className="uppercase text-[10px]">
                {envLabel}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium leading-tight">
                {profile?.full_name || profile?.email || "Staff"}
              </p>
              {role && (
                <p className="text-xs text-muted-foreground">{staffRoleLabel(role)}</p>
              )}
            </div>
            <Button variant="outline" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4 mr-1" />
              Sign out
            </Button>
          </div>
        </header>

        {/* Mobile nav drawer */}
        {mobileOpen && (
          <div className="md:hidden border-b bg-sidebar p-3 space-y-1">
            <NavLinks />
          </div>
        )}

        <main className="min-h-0 flex-1 overflow-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
