"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingCart,
  Megaphone,
  Users,
  Settings,
  Star,
  Images,
  LogOut,
  ExternalLink,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronRight,
  Sun,
  Moon,
} from "lucide-react";

const LINKS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/orders", label: "Orders", icon: ShoppingCart },
  { href: "/products", label: "Products", icon: Package },
  { href: "/categories", label: "Categories", icon: FolderTree },
  { href: "/reviews", label: "Customer Reviews", icon: Star },
  { href: "/gallery", label: "Gallery Management", icon: Images },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/marketing", label: "Marketing", icon: Megaphone },
  { href: "/settings", label: "CMS & Email", icon: Settings },
];

export default function AdminShell({ title, subtitle, actions, children }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const storeUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("atelier_admin_theme");
      const isDark = saved === "dark";
      setDarkMode(isDark);
      document.documentElement.classList.toggle("dark", isDark);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleTheme = () => {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("atelier_admin_theme", next ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
  };

  const currentNav = LINKS.find((l) => l.href === pathname) || LINKS[0];

  const SidebarInner = ({ isMobile = false }) => (
    <div className="flex h-full flex-col justify-between overflow-hidden bg-white dark:bg-[#111827]">
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#E5E7EB] px-4 dark:border-[#1F2937]">
          {(!collapsed || isMobile) && (
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#4F46E5] text-xs font-bold text-white">
                AN
              </div>
              <div className="truncate">
                <p className="truncate text-sm font-bold tracking-tight text-[#111827] dark:text-white">
                  Atelier Noir
                </p>
                <p className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                  Admin Console
                </p>
              </div>
            </div>
          )}
          {!isMobile ? (
            <button
              onClick={() => setCollapsed(!collapsed)}
              aria-label="Toggle sidebar"
              className={`rounded-lg p-1.5 text-[#6B7280] transition hover:bg-[#F3F4F6] hover:text-[#111827] dark:text-[#9CA3AF] dark:hover:bg-[#1F2937] dark:hover:text-white ${
                collapsed ? "mx-auto" : ""
              }`}
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          ) : (
            <button
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="rounded-lg p-1.5 text-[#6B7280] hover:bg-[#F3F4F6] dark:text-[#9CA3AF] dark:hover:bg-[#1F2937]"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {LINKS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                title={collapsed && !isMobile ? item.label : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-[#EEF2FF] text-[#4F46E5] dark:bg-[#4F46E5]/20 dark:text-[#A5B4FC]"
                    : "text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#111827] dark:text-[#9CA3AF] dark:hover:bg-[#1F2937] dark:hover:text-white"
                } ${collapsed && !isMobile ? "justify-center px-2" : ""}`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="shrink-0 border-t border-[#E5E7EB] p-3 dark:border-[#1F2937]">
        <a
          href={storeUrl}
          target="_blank"
          rel="noreferrer"
          title={collapsed && !isMobile ? "View Storefront" : undefined}
          className={`flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-[#4B5563] transition hover:bg-[#F3F4F6] hover:text-[#111827] dark:text-[#9CA3AF] dark:hover:bg-[#1F2937] dark:hover:text-white ${
            collapsed && !isMobile ? "justify-center px-2" : ""
          }`}
        >
          <ExternalLink className="h-4 w-4 shrink-0" />
          {(!collapsed || isMobile) && <span>View Storefront</span>}
        </a>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          title={collapsed && !isMobile ? "Sign Out" : undefined}
          className={`mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-[#DC2626] transition hover:bg-[#FEF2F2] dark:text-[#F87171] dark:hover:bg-[#DC2626]/15 ${
            collapsed && !isMobile ? "justify-center px-2" : ""
          }`}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0B0F19]">
      {/* Fixed Left Sidebar (Tablet md+ & Desktop) */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-40 hidden h-dvh border-r border-[#E5E7EB] bg-white transition-all duration-200 dark:border-[#1F2937] dark:bg-[#111827] md:block ${
          collapsed ? "w-16" : "w-64"
        }`}
      >
        <SidebarInner />
      </aside>

      {/* Mobile Drawer (< md) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />
          <aside className="relative z-10 h-dvh w-72 max-w-[82vw] shadow-2xl">
            <SidebarInner isMobile />
          </aside>
        </div>
      )}

      {/* Main Content Area offset by fixed sidebar on md+ */}
      <div
        className={`flex min-h-screen flex-col transition-all duration-200 ${
          collapsed ? "md:pl-16" : "md:pl-64"
        }`}
      >
        {/* Top Header Bar */}
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E5E7EB] bg-white/95 px-4 backdrop-blur-md dark:border-[#1F2937] dark:bg-[#111827]/95 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="rounded-lg p-2 text-[#4B5563] hover:bg-[#F3F4F6] dark:text-[#9CA3AF] dark:hover:bg-[#1F2937] md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
              <span className="hidden sm:inline">Admin</span>
              <ChevronRight className="hidden h-4 w-4 sm:inline" />
              <span className="font-semibold text-[#111827] dark:text-white">
                {currentNav.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              aria-label="Toggle dark mode"
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] text-[#374151] transition hover:border-[#4F46E5] hover:text-[#4F46E5] dark:border-[#374151] dark:bg-[#1F2937] dark:text-[#FDE047]"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <div className="flex items-center gap-2.5 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] py-1 pl-1.5 pr-3 dark:border-[#374151] dark:bg-[#1F2937]">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#4F46E5] text-xs font-semibold text-white">
                {(session?.user?.name?.[0] || "A").toUpperCase()}
              </div>
              <div className="hidden text-left sm:block">
                <p className="text-xs font-semibold text-[#111827] dark:text-white">
                  {session?.user?.name || "Admin"}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="no-print mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
            <div>
              {subtitle && (
                <p className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5] dark:text-[#A5B4FC]">
                  {subtitle}
                </p>
              )}
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#111827] dark:text-white sm:text-3xl">
                {title}
              </h1>
            </div>
            {actions && <div className="flex items-center gap-3">{actions}</div>}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
