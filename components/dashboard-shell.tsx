// ==============================================
// Dashboard Shell — Sidebar + Content
// ==============================================

"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOutAction } from "@/app/actions/auth-actions";
import { cn, getInitials } from "@/lib/utils";
import {
  Zap,
  LayoutDashboard,
  FolderKanban,
  Wallet,
  Brain,
  Settings,
  MessageSquare,
  Search,
  FileText,
  Milestone,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Crown,
  Inbox,
} from "lucide-react";

interface DashboardShellProps {
  userId: string;
  userEmail: string;
  fullName: string;
  roleSelection: string;
  avatarUrl: string | null;
  isPro: boolean;
  children: React.ReactNode;
}

// Navigation items by role
const FREELANCER_NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/projects", label: "Projects", icon: FolderKanban },
  { href: "/dashboard/ledger", label: "Ledger", icon: Wallet },
  { href: "/dashboard/auditor", label: "AI Auditor", icon: Brain },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

const CLIENT_NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/scoping", label: "AI Scoping", icon: Search },
  { href: "/dashboard/proposals", label: "Proposals", icon: FileText },
  { href: "/dashboard/milestones", label: "Milestones", icon: Milestone },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export default function DashboardShell({
  userEmail,
  fullName,
  roleSelection,
  avatarUrl,
  isPro,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [activeRole, setActiveRole] = useState<"FREELANCER" | "CLIENT">(
    roleSelection === "CLIENT" ? "CLIENT" : "FREELANCER"
  );

  const isDualRole = roleSelection === "BOTH";
  const navItems = activeRole === "CLIENT" ? CLIENT_NAV : FREELANCER_NAV;

  return (
    <div className="min-h-screen flex bg-zinc-950">
      {/* ===== SIDEBAR ===== */}
      <aside
        className={cn(
          "fixed left-0 top-0 bottom-0 z-40 flex flex-col bg-zinc-950 border-r border-zinc-800/50 transition-all duration-300",
          collapsed ? "w-[68px]" : "w-[240px]"
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-4 h-16 border-b border-zinc-800/50">
          <div className="w-8 h-8 rounded-lg bg-purple-600 flex items-center justify-center flex-shrink-0">
            <Zap className="w-4 h-4 text-white" />
          </div>
          {!collapsed && (
            <span className="text-base font-bold text-white tracking-tight truncate">
              TalentStage
            </span>
          )}
        </div>

        {/* Role Switcher (dual-role only) */}
        {isDualRole && !collapsed && (
          <div className="px-3 pt-4 pb-2">
            <div className="flex rounded-lg bg-zinc-900 p-0.5 border border-zinc-800">
              {(["FREELANCER", "CLIENT"] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setActiveRole(r)}
                  className={cn(
                    "flex-1 py-1.5 text-xs font-medium rounded-md transition-all",
                    activeRole === r
                      ? "bg-purple-600 text-white"
                      : "text-zinc-400 hover:text-zinc-200"
                  )}
                >
                  {r === "FREELANCER" ? "Freelancer" : "Client"}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Nav Items */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150",
                  isActive
                    ? "bg-purple-600/15 text-purple-300 border border-purple-500/20"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50"
                )}
                title={collapsed ? item.label : undefined}
              >
                <item.icon className="w-4.5 h-4.5 flex-shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}

          {/* Inbox link */}
          <Link
            href="/inbox"
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150",
              pathname === "/inbox"
                ? "bg-purple-600/15 text-purple-300 border border-purple-500/20"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50"
            )}
            title={collapsed ? "Inbox" : undefined}
          >
            <Inbox className="w-4.5 h-4.5 flex-shrink-0" />
            {!collapsed && <span>Inbox</span>}
          </Link>
        </nav>

        {/* User card */}
        <div className="px-3 pb-3 border-t border-zinc-800/50 pt-3">
          <div
            className={cn(
              "flex items-center gap-3 px-2 py-2 rounded-lg",
              collapsed ? "justify-center" : ""
            )}
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={fullName}
                className="w-8 h-8 rounded-full object-cover flex-shrink-0"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-xs font-semibold text-purple-300 flex-shrink-0">
                {getInitials(fullName || "U")}
              </div>
            )}
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-medium text-white truncate">
                    {fullName}
                  </span>
                  {isPro && (
                    <Crown className="w-3 h-3 text-amber-400 flex-shrink-0" />
                  )}
                </div>
                <span className="text-xs text-zinc-500 truncate block">
                  {userEmail}
                </span>
              </div>
            )}
          </div>
          <form action={signOutAction}>
            <button
              type="submit"
              className={cn(
                "flex items-center gap-2 w-full px-3 py-2 mt-1 rounded-lg text-sm text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-all",
                collapsed ? "justify-center" : ""
              )}
            >
              <LogOut className="w-4 h-4 flex-shrink-0" />
              {!collapsed && <span>Sign Out</span>}
            </button>
          </form>
        </div>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-700 transition-all z-50"
        >
          {collapsed ? (
            <ChevronRight className="w-3 h-3" />
          ) : (
            <ChevronLeft className="w-3 h-3" />
          )}
        </button>
      </aside>

      {/* ===== MAIN CONTENT ===== */}
      <main
        className={cn(
          "flex-1 transition-all duration-300",
          collapsed ? "ml-[68px]" : "ml-[240px]"
        )}
      >
        <div className="p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
