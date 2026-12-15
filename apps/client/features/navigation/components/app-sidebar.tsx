import Link from "next/link";
import { BrandMark } from "@/components/system/brand-mark";
import { AppSidebarFrame } from "./app-sidebar-frame";
export function AppSidebar() {
  return (
    <AppSidebarFrame>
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
    </AppSidebarFrame>
  );
}
