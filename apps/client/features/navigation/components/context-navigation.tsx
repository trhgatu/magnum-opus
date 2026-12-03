"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { availableProductNavigation } from "@/features/navigation/config/product-navigation";
import {
  isNavigationItemActive,
  isProductSpaceActive,
} from "@/features/navigation/lib/navigation-state";
import { cn } from "@/lib/utils";

interface ContextNavigationProps {
  onNavigate?: () => void;
  /** Chỉ hiển thị icon, ẩn nhãn/mô tả — dùng khi sidebar desktop đang thu
   * gọn. Không áp dụng cho mobile drawer (luôn hiển thị đầy đủ). */
  collapsed?: boolean;
}

export function ContextNavigation({
  onNavigate,
  collapsed = false,
}: ContextNavigationProps) {
  const pathname = usePathname();
  const [openSpaces, setOpenSpaces] = useState<Record<string, boolean>>({});

  function toggleSpace(spaceId: string) {
    setOpenSpaces((prev) => ({
      ...prev,
      [spaceId]: !(prev[spaceId] ?? true),
    }));
  }

  return (
    <nav
      aria-label="Không gian sản phẩm"
      className={cn("space-y-5", collapsed && "space-y-3")}
    >
      {availableProductNavigation.map((space, index) => {
        const isSpaceActive = isProductSpaceActive(pathname, space);
        const isSpaceOpen = openSpaces[space.id] ?? true;
        const SpaceIcon = space.icon;

        return (
          <details
            key={space.id}
            open={collapsed || isSpaceOpen}
            className={cn(
              "group",
              collapsed &&
                index > 0 &&
                "border-t border-sidebar-border/60 pt-3",
            )}
          >
            <summary
              title={space.label}
              onClick={(event) => {
                event.preventDefault();
                if (!collapsed) {
                  toggleSpace(space.id);
                }
              }}
              className={cn(
                "flex cursor-pointer list-none items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 outline-none transition-colors hover:bg-sidebar-accent/45 focus-visible:ring-2 focus-visible:ring-sidebar-ring [&::-webkit-details-marker]:hidden",
                collapsed && "sr-only",
              )}
            >
              <span className="flex min-w-0 items-center gap-2">
                <SpaceIcon
                  className={cn(
                    "size-3.5 shrink-0 text-muted-foreground",
                    isSpaceActive && "text-sidebar-primary",
                  )}
                  aria-hidden="true"
                />
                <span
                  className={cn(
                    "truncate text-xs font-semibold uppercase tracking-[0.12em] text-sidebar-foreground/80",
                    isSpaceActive && "text-sidebar-primary",
                  )}
                >
                  {space.label}
                </span>
              </span>
              <ChevronDown
                className="size-3.5 shrink-0 text-muted-foreground/75 transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>

            <div
              className={cn(
                "mt-1 ml-3 space-y-0.5 border-l border-sidebar-border/70 pl-2.5",
                collapsed &&
                  "mt-0 ml-0 flex flex-col items-center gap-1 border-l-0 pl-0",
              )}
            >
              {space.items.map((item) => {
                const isActive = isNavigationItemActive(pathname, item);
                const ItemIcon = item.icon;

                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    title={item.label}
                    aria-label={item.label}
                    aria-current={isActive ? "page" : undefined}
                    onClick={onNavigate}
                    className={cn(
                      "flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm text-muted-foreground transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
                      collapsed && "size-10 justify-center px-0",
                      isActive &&
                        "bg-sidebar-accent font-medium text-sidebar-accent-foreground hover:bg-sidebar-accent",
                    )}
                  >
                    <ItemIcon
                      className={cn(
                        "size-4 shrink-0",
                        isActive && "text-sidebar-primary",
                      )}
                      aria-hidden="true"
                    />
                    {!collapsed ? (
                      <span className="truncate">{item.label}</span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          </details>
        );
      })}
    </nav>
  );
}
