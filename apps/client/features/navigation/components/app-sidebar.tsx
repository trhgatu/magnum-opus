"use client";

import { PanelLeft } from "lucide-react";
import Link from "next/link";

import { BrandMark } from "@/components/system/brand-mark";
import { ContextNavigation } from "@/features/navigation/components/context-navigation";
import { useSidebar } from "@/features/navigation/components/sidebar-provider";
import { cn } from "@/lib/utils";

export function AppSidebar() {
  const { collapsed, toggleCollapsed } = useSidebar();

  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200 motion-reduce:transition-none lg:flex",
        collapsed ? "w-16" : "w-60",
      )}
    >
      <div
        className={cn(
          "flex h-16 items-center justify-between border-b border-sidebar-border px-4",
          collapsed && "justify-center px-2",
        )}
      >
        {!collapsed ? (
          <Link
            href="/"
            aria-label="Magnum Opus"
            className="flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
          >
            <BrandMark className="size-8 shrink-0" />
            <span className="min-w-0">
              <span className="block font-display text-[15px] font-semibold leading-tight tracking-tight">
                Magnum Opus
              </span>
              <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                Personal system
              </span>
            </span>
          </Link>
        ) : null}

        <button
          type="button"
          title="Thu gọn hoặc mở rộng thanh điều hướng"
          aria-label="Thu gọn hoặc mở rộng thanh điều hướng"
          aria-pressed={collapsed}
          onClick={toggleCollapsed}
          className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring"
        >
          <PanelLeft className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div
        className={cn(
          "min-h-0 flex-1 overflow-y-auto px-3 py-5",
          collapsed && "px-2 py-4",
        )}
      >
        <ContextNavigation collapsed={collapsed} />
      </div>

      {!collapsed ? (
        <div className="border-t border-sidebar-border px-4 py-3 font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
          Capture · Reflect · Transform
        </div>
      ) : null}
    </aside>
  );
}
